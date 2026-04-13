/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/scripts/check-architecture.js
 * Modulo principal: apps/web/scripts
 * Rol del fichero: Archivo de soporte del dominio scripts operativos. Participa en la implementacion actual de check architecture.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const projectRoot = process.cwd();
const roots = ["domain", "server", "src"];
const sourceFileExtensions = new Set([".js", ".jsx"]);
const importPattern =
  /\b(?:import|export)\s[\s\S]*?\bfrom\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/gm;
const errors = [];
const deprecatedAuthWrapperFiles = new Set([
  "authBootstrapRepository.js",
  "authDomainError.js",
  "authGuards.js",
  "authPolicy.js",
  "authRoleCatalog.js",
  "authSessionRepository.js",
  "authSessionRoutes.js",
  "authSessionSchema.js",
  "emailVerificationRepository.js",
  "emailVerificationRoutes.js",
  "emailVerificationSchema.js",
  "identityNormalization.js",
  "passwordSecurity.js",
  "policyAcceptanceRepository.js",
  "registrationRequestRepository.js",
  "registrationRequestRoutes.js",
  "registrationRequestSchema.js",
  "sessionClientContext.js",
  "sessionCookies.js"
]);

function walkDirectory(directoryPath, collector) {
  if (!existsSync(directoryPath)) {
    return;
  }

  for (const entry of readdirSync(directoryPath, { withFileTypes: true })) {
    const entryPath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      walkDirectory(entryPath, collector);
      continue;
    }

    if (sourceFileExtensions.has(path.extname(entry.name))) {
      collector.push(entryPath);
    }
  }
}

function getSourceFiles() {
  const files = [];

  for (const root of roots) {
    walkDirectory(path.join(projectRoot, root), files);
  }

  return files;
}

function classifyBucket(absolutePath) {
  for (const root of roots) {
    const rootPath = path.join(projectRoot, root);

    if (absolutePath === rootPath || absolutePath.startsWith(`${rootPath}${path.sep}`)) {
      return root;
    }
  }

  return null;
}

function getTopLevelFolder(bucket, absolutePath) {
  if (!bucket) {
    return null;
  }

  const relativePath = path.relative(path.join(projectRoot, bucket), absolutePath);
  const [topLevelFolder] = relativePath.split(path.sep);
  return topLevelFolder ?? null;
}

function resolveLocalModule(sourceFilePath, specifier) {
  if (!specifier.startsWith(".")) {
    return null;
  }

  const candidatePath = path.resolve(path.dirname(sourceFilePath), specifier);
  const fileCandidates = [
    candidatePath,
    `${candidatePath}.js`,
    `${candidatePath}.jsx`,
    path.join(candidatePath, "index.js"),
    path.join(candidatePath, "index.jsx")
  ];

  for (const fileCandidate of fileCandidates) {
    if (existsSync(fileCandidate) && statSync(fileCandidate).isFile()) {
      return fileCandidate;
    }
  }

  return null;
}

function assertAllowedDependency(sourceFilePath, targetFilePath, specifier) {
  const sourceBucket = classifyBucket(sourceFilePath);
  const targetBucket = classifyBucket(targetFilePath);
  const sourceTopLevel = getTopLevelFolder(sourceBucket, sourceFilePath);
  const targetTopLevel = getTopLevelFolder(targetBucket, targetFilePath);
  const displaySourcePath = path.relative(projectRoot, sourceFilePath);
  const displayTargetPath = path.relative(projectRoot, targetFilePath);

  if (sourceBucket === "server" && targetBucket === "src") {
    errors.push(
      `${displaySourcePath} imports ${displayTargetPath} via "${specifier}". Server must depend on domain or server modules, never on src.`
    );
  }

  if (sourceBucket === "src" && targetBucket === "server") {
    errors.push(
      `${displaySourcePath} imports ${displayTargetPath} via "${specifier}". Frontend must not depend on server runtime modules.`
    );
  }

  if (sourceBucket === "domain" && targetBucket && targetBucket !== "domain") {
    errors.push(
      `${displaySourcePath} imports ${displayTargetPath} via "${specifier}". Domain modules must stay isolated from src and server.`
    );
  }

  if (sourceBucket === "src" && sourceTopLevel === "shared" && targetBucket === "src" && targetTopLevel !== "shared") {
    errors.push(
      `${displaySourcePath} imports ${displayTargetPath} via "${specifier}". src/shared must remain generic and may only depend on src/shared or domain.`
    );
  }
}

function assertAllowedPlacement(sourceFilePath) {
  const sourceBucket = classifyBucket(sourceFilePath);
  const sourceTopLevel = getTopLevelFolder(sourceBucket, sourceFilePath);
  const displaySourcePath = path.relative(projectRoot, sourceFilePath);

  if (sourceBucket === "src" && sourceTopLevel === "panels") {
    errors.push(
      `${displaySourcePath} lives inside deprecated src/panels/. Move internal workspace code to src/workspace/ or to the owning domain slice so the tree keeps screaming intent instead of generic containers.`
    );
  }

  if (sourceBucket === "src" && sourceTopLevel === "workspace") {
    const relativePath = path.relative(path.join(projectRoot, "src", "workspace"), sourceFilePath);
    const [workspaceSubfolder] = relativePath.split(path.sep);

    if (workspaceSubfolder === "api" || workspaceSubfolder === "hooks") {
      errors.push(
        `${displaySourcePath} lives inside src/workspace/${workspaceSubfolder}. Admin data hooks and transport code must live inside the owning domain slice (for example auth/admin, events/admin or merch/admin), not in a generic workspace container.`
      );
    }
  }

  if (sourceBucket === "server" && sourceTopLevel === "auth") {
    const relativeAuthPath = path
      .relative(path.join(projectRoot, "server", "auth"), sourceFilePath)
      .replaceAll("\\", "/");

    if (deprecatedAuthWrapperFiles.has(relativeAuthPath)) {
      errors.push(
        `${displaySourcePath} lives in deprecated server/auth wrapper space. Import or place auth code in server/auth/session, server/auth/signup, server/auth/password-reset, server/auth/authorization or server/auth/shared so the backend tree keeps screaming the real subdomain.`
      );
    }
  }
}

for (const sourceFilePath of getSourceFiles()) {
  assertAllowedPlacement(sourceFilePath);
  const fileContent = readFileSync(sourceFilePath, "utf8");

  for (const match of fileContent.matchAll(importPattern)) {
    const specifier = match[1] ?? match[2] ?? "";
    const targetFilePath = resolveLocalModule(sourceFilePath, specifier);

    if (!targetFilePath) {
      continue;
    }

    assertAllowedDependency(sourceFilePath, targetFilePath, specifier);
  }
}

if (errors.length) {
  console.error("Architecture check failed:\n");

  for (const error of errors) {
    console.error(`- ${error}`);
  }

  process.exit(1);
}

console.log("Architecture check passed.");
