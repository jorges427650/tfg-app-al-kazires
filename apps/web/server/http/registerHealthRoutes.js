/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/http/registerHealthRoutes.js
 * Modulo principal: server/http
 * Rol del fichero: Router Express del dominio composicion HTTP backend. Declara endpoints HTTP, validacion de entrada, permisos y respuestas normalizadas.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 * - apps/web/server/db/pool.js
 * - apps/web/server/security/internalDiagnostics.js
 * - apps/web/server/security/noStore.js
 *
 * Puntos de entrada / bloques principales:
 * - GET /health
 * - GET /health/db
 * - GET /health/media
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { constants as fsConstants, promises as fs } from "node:fs";
import { appConfig, mediaStorageDiagnostics } from "../config/env.js";
import { pingDatabase } from "../db/pool.js";
import { requireInternalDiagnosticsAccess } from "../security/internalDiagnostics.js";
import { applyNoStoreHeaders } from "../security/noStore.js";

async function inspectMediaStorage() {
  const storageDir = appConfig.mediaStorageDir;
  let directoryExists = false;
  let isDirectory = false;
  let readable = false;
  let writable = false;
  let errorCode = null;

  try {
    const directoryStat = await fs.stat(storageDir);
    directoryExists = true;
    isDirectory = directoryStat.isDirectory();
  } catch (error) {
    errorCode = error?.code ?? "UNKNOWN";
  }

  if (directoryExists && isDirectory) {
    try {
      await fs.access(storageDir, fsConstants.R_OK);
      readable = true;
    } catch {}

    try {
      await fs.access(storageDir, fsConstants.W_OK);
      writable = true;
    } catch {}
  }

  return {
    ...mediaStorageDiagnostics,
    directoryExists,
    isDirectory,
    readable,
    writable,
    errorCode
  };
}

export function registerHealthRoutes(app) {
  app.get("/health", applyNoStoreHeaders, (_req, res) => {
    res.json({
      status: "ok"
    });
  });

  app.get("/health/db", applyNoStoreHeaders, requireInternalDiagnosticsAccess, async (_req, res) => {
    try {
      await pingDatabase();
      res.json({
        status: "ok",
        database: "reachable",
        time: new Date().toISOString()
      });
    } catch (error) {
      console.error("[health/db]", error);
      res.status(503).json({
        status: "error",
        database: "unreachable",
        message: "No se ha podido verificar la conectividad con la base de datos.",
        time: new Date().toISOString()
      });
    }
  });

  app.get("/health/media", applyNoStoreHeaders, requireInternalDiagnosticsAccess, async (_req, res) => {
    try {
      res.json({
        status: "ok",
        media: await inspectMediaStorage(),
        time: new Date().toISOString()
      });
    } catch (error) {
      console.error("[health/media]", error);
      res.status(503).json({
        status: "error",
        message: "No se ha podido inspeccionar el almacenamiento de media.",
        time: new Date().toISOString()
      });
    }
  });
}
