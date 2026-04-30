/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/scripts/dbmate.js
 * Modulo principal: apps/web/scripts
 * Rol del fichero: Archivo de soporte del dominio scripts operativos. Participa en la implementacion actual de dbmate.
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
import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, "..");
const migrationsDir = path.join(appRoot, "db", "migrations");
const schemaFile = path.join(appRoot, "db", "schema.sql");

function encodeUrlPart(value) {
  return encodeURIComponent(String(value ?? ""));
}

function resolveDatabaseUrl() {
  const explicitUrl = process.env.DBMATE_DATABASE_URL || process.env.DATABASE_URL;

  if (explicitUrl) {
    return explicitUrl;
  }

  if (process.env.DB_SOCKET_PATH && !process.env.DB_HOST) {
    throw new Error(
      "DBMATE_DATABASE_URL is required when the app uses DB_SOCKET_PATH. dbmate should run against a TCP/remote MySQL host."
    );
  }

  const host = process.env.DB_HOST?.trim();
  const port = process.env.DB_PORT?.trim() || "3306";
  const database = process.env.DB_NAME?.trim();
  const user = process.env.DB_USER?.trim();
  const password = process.env.DB_PASSWORD;

  if (!host || !database || !user || typeof password !== "string" || password.length === 0) {
    throw new Error(
      "Unable to resolve DATABASE_URL for dbmate. Define DBMATE_DATABASE_URL or DB_HOST, DB_PORT, DB_NAME, DB_USER and DB_PASSWORD."
    );
  }

  return `mysql://${encodeUrlPart(user)}:${encodeUrlPart(password)}@${host}:${port}/${database}`;
}

function printUsage() {
  console.info("Usage: node ./scripts/dbmate.js <up|down|status|dump|new> [args...]");
}

function resolveDbmateCommand() {
  const locator = process.platform === "win32" ? "where.exe" : "which";
  const result = spawnSync(locator, ["dbmate"], {
    cwd: appRoot,
    encoding: "utf8"
  });

  if (result.status !== 0) {
    throw new Error(
      "dbmate is not installed or not available in PATH. Install it first: https://github.com/amacneil/dbmate"
    );
  }

  const resolvedPath = result.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);

  if (!resolvedPath) {
    throw new Error(
      "dbmate is not installed or not available in PATH. Install it first: https://github.com/amacneil/dbmate"
    );
  }

  return resolvedPath;
}

async function main() {
  const userArgs = process.argv.slice(2);

  if (!userArgs.length) {
    printUsage();
    process.exit(1);
  }

  const databaseUrl = resolveDatabaseUrl();
  const dbmateCommand = resolveDbmateCommand();
  const args = [
    "--migrations-dir",
    migrationsDir,
    "--schema-file",
    schemaFile,
    "--url",
    databaseUrl,
    ...userArgs
  ];

  const child = spawn(dbmateCommand, args, {
    cwd: appRoot,
    stdio: "inherit"
  });

  child.on("error", (error) => {
    if (error?.code === "ENOENT") {
      console.error(
        "dbmate is not installed or not available in PATH. Install it first: https://github.com/amacneil/dbmate"
      );
      process.exit(1);
      return;
    }

    console.error(error);
    process.exit(1);
  });

  child.on("exit", (code) => {
    process.exit(code ?? 1);
  });
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
