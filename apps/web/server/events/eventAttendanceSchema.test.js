/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/events/eventAttendanceSchema.test.js
 * Modulo principal: server/events
 * Rol del fichero: Prueba automatizada del contrato de entrada para gestionar el PIN de asistencia.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-19
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/events/eventAttendanceSchema.js
 *
 * Puntos de entrada / bloques principales:
 * - manageEventAttendancePinSchema
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import test from "node:test";
import { manageEventAttendancePinSchema } from "./eventAttendanceSchema.js";

test("manageEventAttendancePinSchema accepts the new second-based short windows", () => {
  assert.equal(
    manageEventAttendancePinSchema.parse({
      durationSeconds: 30
    }).durationSeconds,
    30
  );
  assert.equal(
    manageEventAttendancePinSchema.parse({
      durationSeconds: 900
    }).durationSeconds,
    900
  );
});

test("manageEventAttendancePinSchema still accepts half-minute legacy payloads", () => {
  assert.equal(
    manageEventAttendancePinSchema.parse({
      durationMinutes: 0.5
    }).durationSeconds,
    30
  );
});

test("manageEventAttendancePinSchema rejects old long PIN windows", () => {
  assert.throws(() =>
    manageEventAttendancePinSchema.parse({
      durationMinutes: 20
    })
  );
});
