/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/notifications/notificationRealtimeService.js
 * Modulo principal: server/notifications
 * Rol del fichero: Canal SSE para avisar al cliente cuando cambia el centro de notificaciones.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-27
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 * - apps/web/server/notifications/notificationRepository.js
 *
 * Puntos de entrada / bloques principales:
 * - openNotificationsRealtimeStream()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { appConfig } from "../config/env.js";
import { createDomainError } from "../shared/domainError.js";
import { readNotificationsVersionSnapshot } from "./notificationRepository.js";

const VERSION_POLL_INTERVAL_MS = 3000;
const HEARTBEAT_INTERVAL_MS = 20000;

const clients = new Set();
let latestKnownVersion = null;
let versionPollTimer = null;
let heartbeatTimer = null;
let isPolling = false;

function createStreamLimitError(code, message) {
  return createDomainError(code, message, 429);
}

function writeEvent(res, eventName, payload) {
  res.write(`event: ${eventName}\n`);
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function writeHeartbeat(res) {
  res.write(": keep-alive\n\n");
}

function isClientWritable(client) {
  return !client.res.writableEnded && !client.res.destroyed;
}

function countClientsMatching(predicate) {
  let count = 0;

  for (const client of clients) {
    if (predicate(client)) {
      count += 1;
    }
  }

  return count;
}

function releaseClient(client) {
  if (!clients.has(client)) {
    return;
  }

  if (client.maxDurationTimer) {
    clearTimeout(client.maxDurationTimer);
    client.maxDurationTimer = null;
  }

  clients.delete(client);
  stopRealtimeLoopIfIdle();
}

function enforceStreamQuota({ networkKey, userId, sessionId }) {
  if (clients.size >= appConfig.eventStreamMaxConnectionsTotal) {
    throw createStreamLimitError(
      "NOTIFICATION_STREAM_CAPACITY_REACHED",
      "Hay demasiadas conexiones de notificaciones abiertas. Intentalo de nuevo en unos segundos."
    );
  }

  if (
    networkKey &&
    countClientsMatching((client) => client.networkKey === networkKey) >=
      appConfig.eventStreamMaxConnectionsPerIp
  ) {
    throw createStreamLimitError(
      "NOTIFICATION_STREAM_IP_LIMITED",
      "Se han abierto demasiadas conexiones de notificaciones desde esta red."
    );
  }

  if (
    userId &&
    countClientsMatching((client) => client.userId === userId) >=
      appConfig.eventStreamMaxConnectionsPerUser
  ) {
    throw createStreamLimitError(
      "NOTIFICATION_STREAM_USER_LIMITED",
      "Se han abierto demasiadas conexiones de notificaciones para esta cuenta."
    );
  }

  if (
    sessionId &&
    countClientsMatching((client) => client.sessionId === sessionId) >=
      appConfig.eventStreamMaxConnectionsPerSession
  ) {
    throw createStreamLimitError(
      "NOTIFICATION_STREAM_SESSION_LIMITED",
      "Esta sesion ya tiene demasiadas conexiones de notificaciones abiertas."
    );
  }
}

function stopRealtimeLoopIfIdle() {
  if (clients.size) {
    return;
  }

  if (versionPollTimer) {
    clearInterval(versionPollTimer);
    versionPollTimer = null;
  }

  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }

  latestKnownVersion = null;
}

async function readSafeSnapshot() {
  try {
    return await readNotificationsVersionSnapshot();
  } catch (error) {
    if (error?.code === "ER_NO_SUCH_TABLE") {
      return {
        version: 0,
        changedAt: null
      };
    }

    console.error("[notifications-realtime] version read failed", error);
    return null;
  }
}

async function pollNotificationsVersion() {
  if (isPolling || !clients.size) {
    return;
  }

  isPolling = true;

  try {
    const snapshot = await readSafeSnapshot();

    if (!snapshot) {
      return;
    }

    if (latestKnownVersion === null) {
      latestKnownVersion = snapshot.version;
      return;
    }

    if (snapshot.version === latestKnownVersion) {
      return;
    }

    latestKnownVersion = snapshot.version;

    for (const client of clients) {
      if (!isClientWritable(client)) {
        releaseClient(client);
        continue;
      }

      writeEvent(client.res, "notifications-changed", snapshot);
    }
  } finally {
    isPolling = false;
  }
}

async function ensureRealtimeLoop() {
  if (!clients.size || versionPollTimer || heartbeatTimer) {
    return;
  }

  const initialSnapshot = await readSafeSnapshot();
  latestKnownVersion = initialSnapshot?.version ?? 0;

  versionPollTimer = setInterval(() => {
    void pollNotificationsVersion();
  }, VERSION_POLL_INTERVAL_MS);

  heartbeatTimer = setInterval(() => {
    for (const client of clients) {
      if (!isClientWritable(client)) {
        releaseClient(client);
        continue;
      }

      writeHeartbeat(client.res);
    }
  }, HEARTBEAT_INTERVAL_MS);
}

export async function openNotificationsRealtimeStream(
  res,
  { networkKey = "unknown", userId = null, sessionId = null } = {}
) {
  enforceStreamQuota({ networkKey, userId, sessionId });

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  const snapshot = await readSafeSnapshot();

  if (snapshot) {
    latestKnownVersion = snapshot.version;
    res.write("retry: 4000\n");
    writeEvent(res, "ready", snapshot);
  }

  const client = {
    res,
    networkKey,
    userId,
    sessionId,
    maxDurationTimer: null
  };
  clients.add(client);

  client.maxDurationTimer = setTimeout(() => {
    if (!isClientWritable(client)) {
      releaseClient(client);
      return;
    }

    writeEvent(client.res, "stream-expiring", {
      reason: "max-duration",
      reconnectAfterMs: 1000
    });
    client.res.end();
    releaseClient(client);
  }, appConfig.eventStreamMaxDurationMs);
  client.maxDurationTimer.unref?.();

  await ensureRealtimeLoop();

  return () => {
    releaseClient(client);
  };
}
