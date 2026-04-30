/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/db/pool.js
 * Modulo principal: server/db
 * Rol del fichero: Constructor lazy del pool MySQL y de las opciones de conexion, incluyendo TLS para conexiones TCP de produccion y helpers de ciclo de vida de la base de datos.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - buildDatabaseSslOptions()
 * - buildDbPoolOptions()
 * - getDbPool()
 * - pingDatabase()
 * - closeDbPool()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import fs from "node:fs";
import mysql from "mysql2/promise";
import { databaseConfig } from "../config/env.js";

let pool;

function createDatabaseConfigError() {
  const error = new Error(
    "Database environment variables are missing. Configure DB_HOST or DB_SOCKET_PATH, plus DB_NAME, DB_USER and DB_PASSWORD."
  );
  error.code = "DB_NOT_CONFIGURED";
  error.status = 503;
  return error;
}

function shouldUseDatabaseSsl(config) {
  if (config.socketPath || !config.host) {
    return false;
  }

  if (typeof config.sslEnabled === "boolean") {
    return config.sslEnabled;
  }

  return config.nodeEnv === "production";
}

function readOptionalTlsFile(filePath) {
  if (!filePath) {
    return undefined;
  }

  return fs.readFileSync(filePath, "utf8");
}

export function buildDatabaseSslOptions(config = databaseConfig) {
  if (!shouldUseDatabaseSsl(config)) {
    return undefined;
  }

  const hasTlsMaterials = Boolean(config.sslCaPath || config.sslCertPath || config.sslKeyPath);
  const rejectUnauthorized =
    typeof config.sslRejectUnauthorized === "boolean"
      ? config.sslRejectUnauthorized
      : hasTlsMaterials;

  return {
    minVersion: config.sslMinVersion || "TLSv1.2",
    rejectUnauthorized,
    ...(config.sslCaPath ? { ca: readOptionalTlsFile(config.sslCaPath) } : {}),
    ...(config.sslCertPath ? { cert: readOptionalTlsFile(config.sslCertPath) } : {}),
    ...(config.sslKeyPath ? { key: readOptionalTlsFile(config.sslKeyPath) } : {})
  };
}

export function buildDbPoolOptions(config = databaseConfig) {
  const sslOptions = buildDatabaseSslOptions(config);

  return {
    ...(config.socketPath
      ? { socketPath: config.socketPath }
      : {
          host: config.host,
          port: config.port
        }),
    database: config.name,
    user: config.user,
    password: config.password,
    waitForConnections: true,
    connectionLimit: config.connectionLimit,
    queueLimit: 0,
    namedPlaceholders: true,
    dateStrings: ["DATE"],
    enableKeepAlive: true,
    connectTimeout: config.connectTimeoutMs,
    ...(sslOptions ? { ssl: sslOptions } : {})
  };
}

export function getDbPool() {
  if (!databaseConfig.configured) {
    throw createDatabaseConfigError();
  }

  if (!pool) {
    pool = mysql.createPool(buildDbPoolOptions(databaseConfig));
  }

  return pool;
}

export async function pingDatabase() {
  const connection = await getDbPool().getConnection();

  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

export async function closeDbPool() {
  if (!pool) {
    return;
  }

  await pool.end();
  pool = undefined;
}
