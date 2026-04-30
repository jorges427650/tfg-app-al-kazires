/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/events/eventAttendancePolicy.test.js
 * Modulo principal: server/events
 * Rol del fichero: Prueba automatizada de la politica temporal y de duracion del PIN de asistencia.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-19
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/events/eventAttendancePolicy.js
 *
 * Puntos de entrada / bloques principales:
 * - Duraciones permitidas del PIN
 * - Ventana valida de apertura del PIN
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import test from "node:test";
import {
  EVENT_ATTENDANCE_PIN_DURATION_OPTIONS,
  normalizeEventAttendancePinDurationSeconds,
  resolveEventAttendancePinExpiration,
  resolveEventAttendancePinOpenWindow
} from "../../domain/events/eventAttendancePolicy.js";

test("event attendance PIN policy only exposes the short allowed durations", () => {
  assert.deepEqual(
    EVENT_ATTENDANCE_PIN_DURATION_OPTIONS.map((option) => option.durationSeconds),
    [30, 60, 180, 300, 600, 900]
  );
  assert.equal(normalizeEventAttendancePinDurationSeconds(30), 30);
  assert.equal(normalizeEventAttendancePinDurationSeconds(60), 60);
  assert.equal(normalizeEventAttendancePinDurationSeconds(1200), null);
});

test("event attendance PIN can only be opened from the activity day until the next day start time", () => {
  const startsAt = "2026-04-20T16:00:00.000Z";

  assert.equal(
    resolveEventAttendancePinOpenWindow({
      startsAt,
      now: new Date("2026-04-19T21:59:59.999Z")
    }).canOpen,
    false
  );
  assert.equal(
    resolveEventAttendancePinOpenWindow({
      startsAt,
      now: new Date("2026-04-19T22:00:00.000Z")
    }).canOpen,
    true
  );
  assert.equal(
    resolveEventAttendancePinOpenWindow({
      startsAt,
      now: new Date("2026-04-21T15:59:59.999Z")
    }).canOpen,
    true
  );
  assert.equal(
    resolveEventAttendancePinOpenWindow({
      startsAt,
      now: new Date("2026-04-21T16:00:00.000Z")
    }).canOpen,
    false
  );
});

test("event attendance PIN expiration is clamped to the allowed opening window", () => {
  const result = resolveEventAttendancePinExpiration({
    startsAt: "2026-04-20T16:00:00.000Z",
    durationSeconds: 900,
    now: new Date("2026-04-21T15:59:30.000Z")
  });

  assert.equal(result.canOpen, true);
  assert.equal(result.expiresAt?.toISOString(), "2026-04-21T16:00:00.000Z");
});
