/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/session/presence.test.js
 * Modulo principal: server/auth/session
 * Rol del fichero: Prueba automatizada del area auth/session backend. Verifica
 * la clasificacion de presencia usada por el directorio admin de usuarios.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-19
 *
 * Referencias directas:
 * - apps/web/server/auth/session/repository.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import test from "node:test";
import { resolveUserPresenceState } from "./repository.js";

const fixedNow = new Date("2026-04-19T12:00:00.000Z");

test("resolveUserPresenceState marks active sessions seen in the last five minutes as online", () => {
  const presence = resolveUserPresenceState({
    activeSessionCount: 1,
    activeSessionLastSeenAt: new Date("2026-04-19T11:56:30.000Z"),
    now: fixedNow
  });

  assert.equal(presence.presenceStatus, "ONLINE");
  assert.equal(presence.isOnline, true);
});

test("resolveUserPresenceState marks active sessions seen in the last thirty minutes as recent", () => {
  const presence = resolveUserPresenceState({
    activeSessionCount: 1,
    activeSessionLastSeenAt: new Date("2026-04-19T11:42:00.000Z"),
    now: fixedNow
  });

  assert.equal(presence.presenceStatus, "RECENT");
  assert.equal(presence.isOnline, false);
});

test("resolveUserPresenceState marks stale or missing active sessions as offline", () => {
  assert.equal(
    resolveUserPresenceState({
      activeSessionCount: 1,
      activeSessionLastSeenAt: new Date("2026-04-19T11:10:00.000Z"),
      now: fixedNow
    }).presenceStatus,
    "OFFLINE"
  );

  assert.equal(
    resolveUserPresenceState({
      activeSessionCount: 0,
      activeSessionLastSeenAt: new Date("2026-04-19T11:59:00.000Z"),
      now: fixedNow
    }).presenceStatus,
    "OFFLINE"
  );
});
