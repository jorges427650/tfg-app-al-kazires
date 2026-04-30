/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/events/eventRealtimeService.js
 * Modulo principal: server/events
 * Rol del fichero: Archivo de soporte del dominio eventos backend. Participa en la implementacion actual de event realtime service.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/db/pool.js
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - openEventsRealtimeStream()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { getDbPool } from "../db/pool.js";
import { appConfig } from "../config/env.js";
import { createDomainError } from "../shared/domainError.js";

const EVENT_RUNTIME_STATE_ID = 1;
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
      "EVENT_STREAM_CAPACITY_REACHED",
      "Hay demasiadas conexiones de actualizacion abiertas. Intentalo de nuevo en unos segundos."
    );
  }

  if (
    networkKey &&
    countClientsMatching((client) => client.networkKey === networkKey) >=
      appConfig.eventStreamMaxConnectionsPerIp
  ) {
    throw createStreamLimitError(
      "EVENT_STREAM_IP_LIMITED",
      "Se han abierto demasiadas conexiones de actualizacion desde esta red."
    );
  }

  if (
    userId &&
    countClientsMatching((client) => client.userId === userId) >=
      appConfig.eventStreamMaxConnectionsPerUser
  ) {
    throw createStreamLimitError(
      "EVENT_STREAM_USER_LIMITED",
      "Se han abierto demasiadas conexiones de actualizacion para esta cuenta."
    );
  }

  if (
    sessionId &&
    countClientsMatching((client) => client.sessionId === sessionId) >=
      appConfig.eventStreamMaxConnectionsPerSession
  ) {
    throw createStreamLimitError(
      "EVENT_STREAM_SESSION_LIMITED",
      "Esta sesion ya tiene demasiadas conexiones de actualizacion abiertas."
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

async function readEventsVersionSnapshot() {
  try {
    const [rows] = await getDbPool().execute(
      `
        SELECT
          events_version AS eventsVersion,
          last_changed_at AS lastChangedAt
        FROM event_runtime_state
        WHERE state_id = ?
        LIMIT 1
      `,
      [EVENT_RUNTIME_STATE_ID]
    );

    const row = rows[0] ?? null;

    if (!row) {
      return {
        version: 0,
        changedAt: null
      };
    }

    return {
      version: Number(row.eventsVersion ?? 0),
      changedAt: row.lastChangedAt ? new Date(row.lastChangedAt).toISOString() : null
    };
  } catch (error) {
    if (error?.code === "ER_NO_SUCH_TABLE") {
      return {
        version: 0,
        changedAt: null
      };
    }

    console.error("[events-realtime] version read failed", error);
    return null;
  }
}

async function pollEventsVersion() {
  if (isPolling || !clients.size) {
    return;
  }

  isPolling = true;

  try {
    const snapshot = await readEventsVersionSnapshot();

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

      writeEvent(client.res, "events-changed", snapshot);
    }
  } finally {
    isPolling = false;
  }
}

async function ensureRealtimeLoop() {
  if (!clients.size || versionPollTimer || heartbeatTimer) {
    return;
  }

  const initialSnapshot = await readEventsVersionSnapshot();
  latestKnownVersion = initialSnapshot?.version ?? 0;

  versionPollTimer = setInterval(() => {
    void pollEventsVersion();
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

export async function openEventsRealtimeStream(
  res,
  { networkKey = "unknown", userId = null, sessionId = null } = {}
) {
  enforceStreamQuota({ networkKey, userId, sessionId });

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  const snapshot = await readEventsVersionSnapshot();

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
