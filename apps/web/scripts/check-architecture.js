/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/scripts/check-architecture.js
 * Modulo principal: apps/web/scripts
 * Rol del fichero: Guardia de arquitectura para mantener fronteras entre src, server y domain.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-29
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - assertAllowedDependency()
 * - assertAllowedPlacement()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const projectRoot = process.cwd();
const roots = ["domain", "server", "src"];
const rootTopLevel = "__root__";
const sourceFileExtensions = new Set([".js", ".jsx"]);
const importPattern =
  /\b(?:import|export)\s[\s\S]*?\bfrom\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/gm;
const errors = [];

const frontendKnownFolders = new Set([
  "app",
  "auth",
  "events",
  "legal",
  "merch",
  "notifications",
  "profile",
  "service-worker",
  "settings",
  "shared",
  "wallet",
  "workspace"
]);
const frontendCrossDomainAllowlist = new Set([
  "auth->app",
  "auth->legal",
  "auth->profile",
  "events->app",
  "events->auth",
  "merch->app",
  "merch->auth",
  "notifications->auth",
  "profile->app",
  "profile->auth",
  "profile->merch",
  "profile->wallet",
  "profile->workspace",
  "settings->auth",
  "settings->notifications",
  "wallet->auth",
  "workspace->auth",
  "workspace->events",
  "workspace->merch"
]);
const frontendDomainContractAllowlist = new Set([
  "events->events",
  "merch->merch"
]);

const serverDomainFolders = new Set([
  "auth",
  "events",
  "merch",
  "notifications",
  "profile",
  "wallet"
]);
const serverInfrastructureFolders = new Set([
  "config",
  "db",
  "http",
  "media",
  "security",
  "shared"
]);
const serverKnownFolders = new Set([
  ...serverDomainFolders,
  ...serverInfrastructureFolders
]);
const serverCrossDomainAllowlist = new Set([
  "auth->notifications",
  "db->auth",
  "events->auth",
  "events->notifications",
  "events->wallet",
  "merch->auth",
  "merch->notifications",
  "notifications->auth",
  "profile->auth",
  "wallet->auth"
]);
const serverDomainContractAllowlist = new Set([
  "auth->access",
  "events->access",
  "events->events",
  "events->organization",
  "merch->access",
  "merch->merch",
  "profile->events",
  "profile->organization",
  "wallet->events"
]);

const domainKnownFolders = new Set([
  "access",
  "events",
  "merch",
  "organization"
]);
const forbiddenDomainRuntimeImportPrefixes = [
  "@tanstack/",
  "express",
  "helmet",
  "mysql2",
  "nodemailer",
  "react",
  "react-dom",
  "react-router-dom",
  "vite",
  "web-push"
];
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
  const segments = relativePath.split(path.sep);

  if (segments.length <= 1) {
    return rootTopLevel;
  }

  return segments[0] ?? null;
}

function displayPath(absolutePath) {
  return path.relative(projectRoot, absolutePath).replaceAll("\\", "/");
}

function edgeKey(sourceTopLevel, targetTopLevel) {
  return `${sourceTopLevel}->${targetTopLevel}`;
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

function pushDependencyError(sourceFilePath, targetFilePath, specifier, message) {
  errors.push(
    `${displayPath(sourceFilePath)} imports ${displayPath(targetFilePath)} via "${specifier}". ${message}`
  );
}

function assertKnownFolder(sourceBucket, sourceTopLevel, sourceFilePath) {
  if (sourceTopLevel === rootTopLevel) {
    return;
  }

  if (sourceBucket === "src" && !frontendKnownFolders.has(sourceTopLevel)) {
    errors.push(
      `${displayPath(sourceFilePath)} lives inside unknown src/${sourceTopLevel}. Add a clear bounded-context folder or declare the new top-level slice in arch:check.`
    );
  }

  if (sourceBucket === "server" && !serverKnownFolders.has(sourceTopLevel)) {
    errors.push(
      `${displayPath(sourceFilePath)} lives inside unknown server/${sourceTopLevel}. Backend code must live in a declared domain or infrastructure slice.`
    );
  }

  if (sourceBucket === "domain" && !domainKnownFolders.has(sourceTopLevel)) {
    errors.push(
      `${displayPath(sourceFilePath)} lives inside unknown domain/${sourceTopLevel}. Pure domain contracts must be declared before use.`
    );
  }
}

function assertAllowedFrontendDependency(sourceFilePath, targetFilePath, specifier, sourceTopLevel, targetTopLevel) {
  if (sourceTopLevel === targetTopLevel || targetTopLevel === "shared") {
    return;
  }

  if (sourceTopLevel === rootTopLevel) {
    if (targetTopLevel === "app" || targetTopLevel === "shared") {
      return;
    }

    pushDependencyError(
      sourceFilePath,
      targetFilePath,
      specifier,
      "Frontend root files may bootstrap src/app or src/shared only."
    );
    return;
  }

  if (sourceTopLevel === "app") {
    return;
  }

  if (!frontendCrossDomainAllowlist.has(edgeKey(sourceTopLevel, targetTopLevel))) {
    pushDependencyError(
      sourceFilePath,
      targetFilePath,
      specifier,
      `Cross-domain frontend imports are locked. Route communication through src/app, src/shared, or add an explicit reviewed edge for ${sourceTopLevel}->${targetTopLevel}.`
    );
  }
}

function assertAllowedServerDependency(sourceFilePath, targetFilePath, specifier, sourceTopLevel, targetTopLevel) {
  if (
    sourceTopLevel === targetTopLevel ||
    sourceTopLevel === rootTopLevel ||
    targetTopLevel === rootTopLevel ||
    serverInfrastructureFolders.has(targetTopLevel)
  ) {
    return;
  }

  if (sourceTopLevel === "http" && serverDomainFolders.has(targetTopLevel)) {
    return;
  }

  if (serverCrossDomainAllowlist.has(edgeKey(sourceTopLevel, targetTopLevel))) {
    return;
  }

  if (serverDomainFolders.has(sourceTopLevel) && serverDomainFolders.has(targetTopLevel)) {
    pushDependencyError(
      sourceFilePath,
      targetFilePath,
      specifier,
      `Cross-domain backend imports are locked. Use server/http composition, a shared contract, or add an explicit reviewed edge for ${sourceTopLevel}->${targetTopLevel}.`
    );
    return;
  }

  if (serverInfrastructureFolders.has(sourceTopLevel) && serverDomainFolders.has(targetTopLevel)) {
    pushDependencyError(
      sourceFilePath,
      targetFilePath,
      specifier,
      `Backend infrastructure must not depend on domain slices unless the edge is explicit. Current edge ${sourceTopLevel}->${targetTopLevel} is not allowed.`
    );
  }
}

function assertAllowedDependency(sourceFilePath, targetFilePath, specifier) {
  const sourceBucket = classifyBucket(sourceFilePath);
  const targetBucket = classifyBucket(targetFilePath);
  const sourceTopLevel = getTopLevelFolder(sourceBucket, sourceFilePath);
  const targetTopLevel = getTopLevelFolder(targetBucket, targetFilePath);

  if (sourceBucket === "server" && targetBucket === "src") {
    pushDependencyError(
      sourceFilePath,
      targetFilePath,
      specifier,
      "Server must depend on domain or server modules, never on frontend src."
    );
  }

  if (sourceBucket === "src" && targetBucket === "server") {
    pushDependencyError(
      sourceFilePath,
      targetFilePath,
      specifier,
      "Frontend src must not depend on server runtime modules."
    );
  }

  if (sourceBucket === "domain" && targetBucket && targetBucket !== "domain") {
    pushDependencyError(
      sourceFilePath,
      targetFilePath,
      specifier,
      "Domain modules must stay isolated from src and server."
    );
  }

  if (sourceBucket === "src" && sourceTopLevel === "shared") {
    if (targetBucket !== "src" || targetTopLevel !== "shared") {
      pushDependencyError(
        sourceFilePath,
        targetFilePath,
        specifier,
        "src/shared must remain generic and may only import other src/shared modules."
      );
    }
    return;
  }

  if (sourceBucket === "src" && targetBucket === "domain") {
    if (!frontendDomainContractAllowlist.has(edgeKey(sourceTopLevel, targetTopLevel))) {
      pushDependencyError(
        sourceFilePath,
        targetFilePath,
        specifier,
        `Frontend may only import reviewed pure domain contracts. Edge ${sourceTopLevel}->domain/${targetTopLevel} is not allowed.`
      );
    }
    return;
  }

  if (sourceBucket === "server" && targetBucket === "domain") {
    if (!serverDomainContractAllowlist.has(edgeKey(sourceTopLevel, targetTopLevel))) {
      pushDependencyError(
        sourceFilePath,
        targetFilePath,
        specifier,
        `Server may only import reviewed pure domain contracts. Edge ${sourceTopLevel}->domain/${targetTopLevel} is not allowed.`
      );
    }
    return;
  }

  if (sourceBucket === "domain" && targetBucket === "domain") {
    if (sourceTopLevel !== targetTopLevel) {
      pushDependencyError(
        sourceFilePath,
        targetFilePath,
        specifier,
        `Pure domain slices cannot import sibling domain slices. Share contracts deliberately instead of adding ${sourceTopLevel}->${targetTopLevel}.`
      );
    }
    return;
  }

  if (sourceBucket === "src" && targetBucket === "src") {
    assertAllowedFrontendDependency(sourceFilePath, targetFilePath, specifier, sourceTopLevel, targetTopLevel);
  }

  if (sourceBucket === "server" && targetBucket === "server") {
    assertAllowedServerDependency(sourceFilePath, targetFilePath, specifier, sourceTopLevel, targetTopLevel);
  }
}

function assertAllowedExternalDependency(sourceFilePath, specifier) {
  const sourceBucket = classifyBucket(sourceFilePath);

  if (sourceBucket !== "domain") {
    return;
  }

  if (
    forbiddenDomainRuntimeImportPrefixes.some(
      (forbiddenPrefix) => specifier === forbiddenPrefix || specifier.startsWith(`${forbiddenPrefix}/`)
    )
  ) {
    errors.push(
      `${displayPath(sourceFilePath)} imports external package "${specifier}". Pure domain modules must not depend on UI, HTTP, database, mail or push runtimes.`
    );
  }
}

function assertAllowedPlacement(sourceFilePath) {
  const sourceBucket = classifyBucket(sourceFilePath);
  const sourceTopLevel = getTopLevelFolder(sourceBucket, sourceFilePath);

  assertKnownFolder(sourceBucket, sourceTopLevel, sourceFilePath);

  if (sourceBucket === "src" && sourceTopLevel === "panels") {
    errors.push(
      `${displayPath(sourceFilePath)} lives inside deprecated src/panels/. Move internal workspace code to src/workspace/ or to the owning domain slice so the tree keeps screaming intent instead of generic containers.`
    );
  }

  if (sourceBucket === "src" && sourceTopLevel === "workspace") {
    const relativePath = path.relative(path.join(projectRoot, "src", "workspace"), sourceFilePath);
    const [workspaceSubfolder] = relativePath.split(path.sep);

    if (workspaceSubfolder === "api" || workspaceSubfolder === "hooks") {
      errors.push(
        `${displayPath(sourceFilePath)} lives inside src/workspace/${workspaceSubfolder}. Admin data hooks and transport code must live inside the owning domain slice (for example auth/admin, events/admin or merch/admin), not in a generic workspace container.`
      );
    }
  }

  if (sourceBucket === "server" && sourceTopLevel === "auth") {
    const relativeAuthPath = path
      .relative(path.join(projectRoot, "server", "auth"), sourceFilePath)
      .replaceAll("\\", "/");

    if (deprecatedAuthWrapperFiles.has(relativeAuthPath)) {
      errors.push(
        `${displayPath(sourceFilePath)} lives in deprecated server/auth wrapper space. Import or place auth code in server/auth/session, server/auth/signup, server/auth/password-reset, server/auth/authorization or server/auth/shared so the backend tree keeps screaming the real subdomain.`
      );
    }
  }
}

for (const sourceFilePath of getSourceFiles()) {
  assertAllowedPlacement(sourceFilePath);
  const fileContent = readFileSync(sourceFilePath, "utf8");

  for (const match of fileContent.matchAll(importPattern)) {
    const specifier = match[1] ?? match[2] ?? "";

    if (!specifier.startsWith(".")) {
      assertAllowedExternalDependency(sourceFilePath, specifier);
      continue;
    }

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
