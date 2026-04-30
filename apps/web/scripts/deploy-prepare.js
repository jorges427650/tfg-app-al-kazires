/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/scripts/deploy-prepare.js
 * Modulo principal: apps/web/scripts
 * Rol del fichero: Archivo de soporte del dominio scripts operativos. Participa en la implementacion actual de deploy prepare.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { appConfig, databaseConfig } from "../server/config/env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, "..");
const migrationsDir = path.join(appRoot, "db", "migrations");
const legacyBuildManagedMediaDir = path.join(appRoot, "storage", "media");
const LEGACY_EVENT_RUNTIME_TRIGGER_NAMES = [
  "trg_events_after_insert_runtime_sync",
  "trg_events_after_update_runtime_sync",
  "trg_events_after_delete_runtime_sync"
];

function normalizeOptionalString(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

function resolveMigrationConnectionConfig() {
  const explicitUrl =
    normalizeOptionalString(process.env.DBMATE_DATABASE_URL) ||
    normalizeOptionalString(process.env.DATABASE_URL);

  if (explicitUrl) {
    const parsedUrl = new URL(explicitUrl);

    if (!/^mysql:$/i.test(parsedUrl.protocol)) {
      throw new Error(
        "Automatic deploy migrations only support mysql:// URLs in DBMATE_DATABASE_URL or DATABASE_URL."
      );
    }

    return {
      host: parsedUrl.hostname,
      port: parsedUrl.port ? Number(parsedUrl.port) : 3306,
      database: decodeURIComponent(parsedUrl.pathname.replace(/^\//, "")),
      user: decodeURIComponent(parsedUrl.username),
      password: decodeURIComponent(parsedUrl.password),
      multipleStatements: true
    };
  }

  if (!databaseConfig.configured) {
    throw new Error(
      "Automatic deploy migrations require DBMATE_DATABASE_URL or DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD."
    );
  }

  if (databaseConfig.socketPath) {
    return {
      socketPath: databaseConfig.socketPath,
      database: databaseConfig.name,
      user: databaseConfig.user,
      password: databaseConfig.password,
      multipleStatements: true
    };
  }

  return {
    host: databaseConfig.host,
    port: databaseConfig.port,
    database: databaseConfig.name,
    user: databaseConfig.user,
    password: databaseConfig.password,
    multipleStatements: true
  };
}

function extractMigrationVersion(fileName) {
  const match = /^(\d+)_.*\.sql$/i.exec(fileName);

  if (!match) {
    return null;
  }

  return match[1];
}

function extractUpSqlBlocks(fileContents) {
  const lines = fileContents.split(/\r?\n/);
  const blocks = [];
  let currentBlock = [];
  let insideUpBlock = false;

  for (const line of lines) {
    const directiveMatch = /^\s*--\s*migrate:(up|down)\b/i.exec(line);

    if (directiveMatch) {
      if (insideUpBlock && currentBlock.length) {
        blocks.push(currentBlock.join("\n").trim());
      }

      insideUpBlock = directiveMatch[1].toLowerCase() === "up";
      currentBlock = [];
      continue;
    }

    if (insideUpBlock) {
      currentBlock.push(line);
    }
  }

  if (insideUpBlock && currentBlock.length) {
    blocks.push(currentBlock.join("\n").trim());
  }

  return blocks.filter(Boolean);
}

async function ensureSchemaMigrationsTable(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(255) PRIMARY KEY
    )
  `);
}

function quoteIdentifier(identifier) {
  return `\`${String(identifier).replace(/`/g, "``")}\``;
}

async function repairLegacyEventRuntimeTriggers(connection) {
  const placeholders = LEGACY_EVENT_RUNTIME_TRIGGER_NAMES.map(() => "?").join(", ");
  const [rows] = await connection.execute(
    `
      SELECT
        TRIGGER_NAME AS triggerName,
        DEFINER AS definer
      FROM INFORMATION_SCHEMA.TRIGGERS
      WHERE TRIGGER_SCHEMA = DATABASE()
        AND TRIGGER_NAME IN (${placeholders})
    `,
    LEGACY_EVENT_RUNTIME_TRIGGER_NAMES
  );

  if (!rows.length) {
    return;
  }

  const triggerSummary = rows.map((row) => `${row.triggerName} (${row.definer})`).join(", ");
  console.info(`[deploy-prepare] Removing legacy event triggers: ${triggerSummary}`);

  for (const row of rows) {
    await connection.query(`DROP TRIGGER IF EXISTS ${quoteIdentifier(row.triggerName)}`);
  }
}

async function loadPendingMigrations(connection) {
  const directoryEntries = await fs.readdir(migrationsDir, { withFileTypes: true });
  const migrationFiles = directoryEntries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".sql"))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right));

  const [appliedRows] = await connection.query(`
    SELECT version
    FROM schema_migrations
    ORDER BY version ASC
  `);
  const appliedVersions = new Set(appliedRows.map((row) => String(row.version)));
  const pendingMigrations = [];

  for (const fileName of migrationFiles) {
    const version = extractMigrationVersion(fileName);

    if (!version || appliedVersions.has(version)) {
      continue;
    }

    const filePath = path.join(migrationsDir, fileName);
    const fileContents = await fs.readFile(filePath, "utf8");
    const upBlocks = extractUpSqlBlocks(fileContents);

    if (!upBlocks.length) {
      throw new Error(`Migration ${fileName} does not contain any -- migrate:up block.`);
    }

    pendingMigrations.push({
      fileName,
      version,
      sql: upBlocks.join("\n\n")
    });
  }

  return pendingMigrations;
}

async function runPendingMigrations() {
  const connection = await mysql.createConnection(resolveMigrationConnectionConfig());

  try {
    await ensureSchemaMigrationsTable(connection);
    await repairLegacyEventRuntimeTriggers(connection);
    const pendingMigrations = await loadPendingMigrations(connection);

    if (!pendingMigrations.length) {
      console.info("[deploy-prepare] No pending database migrations.");
      return;
    }

    for (const migration of pendingMigrations) {
      console.info(`[deploy-prepare] Applying migration ${migration.fileName}`);
      await connection.query(migration.sql);
      await connection.execute("INSERT INTO schema_migrations (version) VALUES (?)", [
        migration.version
      ]);
    }
  } finally {
    await connection.end();
  }
}

async function runLegacyUserMediaMaterialization() {
  const [{ materializeLegacyUserMediaBatch }, { closeDbPool }] = await Promise.all([
    import("../server/auth/session/repository.js"),
    import("../server/db/pool.js")
  ]);

  try {
    const summary = await materializeLegacyUserMediaBatch();

    if (!summary.materializedUserCount) {
      console.info("[deploy-prepare] No embedded legacy user media found.");
      return;
    }

    console.info(
      `[deploy-prepare] Materialized ${summary.materializedUserCount} user record(s) from ${summary.scannedUserCount} scanned.`
    );
  } finally {
    await closeDbPool().catch(() => {});
  }
}

async function copyLegacyManagedMediaIfNeeded() {
  const targetMediaDir = path.resolve(appConfig.mediaStorageDir);
  const sourceMediaDir = path.resolve(legacyBuildManagedMediaDir);

  if (targetMediaDir === sourceMediaDir) {
    return;
  }

  const sourceStat = await fs.stat(sourceMediaDir).catch(() => null);

  if (!sourceStat?.isDirectory()) {
    return;
  }

  await fs.mkdir(targetMediaDir, {
    recursive: true
  });

  await fs.cp(sourceMediaDir, targetMediaDir, {
    recursive: true,
    force: false,
    errorOnExist: false
  });

  console.info(
    `[deploy-prepare] Copied legacy managed media into persistent storage (${targetMediaDir}).`
  );
}

async function runNpmBuild() {
  await new Promise((resolve, reject) => {
    const command =
      process.platform === "win32"
        ? process.env.ComSpec || "cmd.exe"
        : "npm";
    const args =
      process.platform === "win32"
        ? ["/d", "/s", "/c", "npm run build"]
        : ["run", "build"];
    const child = spawn(command, args, {
      cwd: appRoot,
      stdio: "inherit",
      env: process.env
    });

    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`npm run build failed with exit code ${code ?? 1}`));
    });
  });
}

async function main() {
  if (appConfig.isProduction) {
    await copyLegacyManagedMediaIfNeeded();
    await runPendingMigrations();
    await runLegacyUserMediaMaterialization();
  } else {
    console.info("[deploy-prepare] Skipping automatic migrations because NODE_ENV is not production.");
  }

  await runNpmBuild();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
