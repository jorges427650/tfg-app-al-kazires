/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/db/pool.test.js
 * Modulo principal: server/db
 * Rol del fichero: Prueba automatizada del area persistencia backend. Verifica contratos, utilidades o comportamiento critico del runtime actual.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/db/pool.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { buildDatabaseSslOptions, buildDbPoolOptions } from "./pool.js";

function createDatabaseConfig(overrides = {}) {
  return {
    nodeEnv: "production",
    configured: true,
    socketPath: "",
    host: "db.example.test",
    port: 3306,
    name: "al_kazires_app",
    user: "app_user",
    password: "secret",
    sslEnabled: null,
    sslRejectUnauthorized: null,
    sslCaPath: "",
    sslCertPath: "",
    sslKeyPath: "",
    sslMinVersion: "TLSv1.2",
    connectionLimit: 10,
    connectTimeoutMs: 10000,
    ...overrides
  };
}

test("buildDatabaseSslOptions enables TLS by default for TCP production connections", () => {
  const ssl = buildDatabaseSslOptions(createDatabaseConfig());

  assert.deepEqual(ssl, {
    minVersion: "TLSv1.2",
    rejectUnauthorized: false
  });
});

test("buildDatabaseSslOptions skips TLS when a Unix socket is used", () => {
  const ssl = buildDatabaseSslOptions(
    createDatabaseConfig({
      socketPath: "/var/run/mysqld/mysqld.sock"
    })
  );

  assert.equal(ssl, undefined);
});

test("buildDatabaseSslOptions honors explicit development opt-in and loads TLS material files", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "akz-db-ssl-"));
  const caPath = path.join(tempDir, "ca.pem");
  const certPath = path.join(tempDir, "cert.pem");
  const keyPath = path.join(tempDir, "key.pem");

  fs.writeFileSync(caPath, "CA_CERT");
  fs.writeFileSync(certPath, "CLIENT_CERT");
  fs.writeFileSync(keyPath, "CLIENT_KEY");

  const ssl = buildDatabaseSslOptions(
    createDatabaseConfig({
      nodeEnv: "development",
      sslEnabled: true,
      sslRejectUnauthorized: true,
      sslCaPath: caPath,
      sslCertPath: certPath,
      sslKeyPath: keyPath,
      sslMinVersion: "TLSv1.3"
    })
  );

  assert.deepEqual(ssl, {
    minVersion: "TLSv1.3",
    rejectUnauthorized: true,
    ca: "CA_CERT",
    cert: "CLIENT_CERT",
    key: "CLIENT_KEY"
  });

  fs.rmSync(tempDir, {
    force: true,
    recursive: true
  });
});

test("buildDbPoolOptions includes ssl options when enabled", () => {
  const poolOptions = buildDbPoolOptions(createDatabaseConfig());

  assert.equal(poolOptions.host, "db.example.test");
  assert.equal(poolOptions.port, 3306);
  assert.deepEqual(poolOptions.dateStrings, ["DATE"]);
  assert.deepEqual(poolOptions.ssl, {
    minVersion: "TLSv1.2",
    rejectUnauthorized: false
  });
});
