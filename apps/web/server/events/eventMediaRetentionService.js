/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/events/eventMediaRetentionService.js
 * Modulo principal: server/events
 * Rol del fichero: Archivo de soporte del dominio eventos backend. Participa en la implementacion actual de event media retention service.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 * - apps/web/server/events/eventRepository.js
 *
 * Puntos de entrada / bloques principales:
 * - startEventMediaRetentionService()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { appConfig, databaseConfig } from "../config/env.js";
import { pruneExpiredEventCoverImages } from "./eventRepository.js";

let cleanupIntervalHandle = null;
let startupCleanupHandle = null;
let cleanupInFlight = false;

async function runEventMediaCleanup(reason) {
  if (cleanupInFlight) {
    return;
  }

  cleanupInFlight = true;

  try {
    const result = await pruneExpiredEventCoverImages({
      retentionDays: appConfig.eventMediaRetentionDays
    });

    if (!result?.checkedCount && !result?.prunedCount) {
      return;
    }

    console.info("[event-media-retention]", {
      reason,
      checkedCount: result.checkedCount,
      prunedCount: result.prunedCount,
      cutoffIso: result.cutoffIso
    });
  } catch (error) {
    console.error("[event-media-retention]", {
      reason,
      message: error instanceof Error ? error.message : String(error)
    });
  } finally {
    cleanupInFlight = false;
  }
}

export function startEventMediaRetentionService() {
  if (!databaseConfig.configured || appConfig.nodeEnv === "test") {
    return () => {};
  }

  if (!startupCleanupHandle) {
    startupCleanupHandle = setTimeout(() => {
      startupCleanupHandle = null;
      void runEventMediaCleanup("startup");
    }, appConfig.eventMediaCleanupStartupDelayMs);
    startupCleanupHandle.unref?.();
  }

  if (!cleanupIntervalHandle) {
    cleanupIntervalHandle = setInterval(() => {
      void runEventMediaCleanup("interval");
    }, appConfig.eventMediaCleanupIntervalMs);
    cleanupIntervalHandle.unref?.();
  }

  return () => {
    if (startupCleanupHandle) {
      clearTimeout(startupCleanupHandle);
      startupCleanupHandle = null;
    }

    if (cleanupIntervalHandle) {
      clearInterval(cleanupIntervalHandle);
      cleanupIntervalHandle = null;
    }
  };
}
