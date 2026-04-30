/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/events/eventAttendanceSchema.js
 * Modulo principal: server/events
 * Rol del fichero: Contrato de validacion del dominio eventos backend. Define entradas aceptadas, restricciones, mensajes de error y normalizacion previa.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/events/eventAttendancePolicy.js
 *
 * Puntos de entrada / bloques principales:
 * - manageEventAttendancePinSchema
 * - eventAttendanceCheckInSchema
 * - eventAttendanceEntryParamsSchema
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { z } from "zod";
import {
  EVENT_ATTENDANCE_PIN_DEFAULT_DURATION_SECONDS,
  normalizeEventAttendancePinDurationSeconds
} from "../../domain/events/eventAttendancePolicy.js";

const PIN_CODE_LENGTH = 6;
const PIN_DURATION_ERROR_MESSAGE =
  "Elige una duracion valida para el PIN: 30 segundos, 1, 3, 5, 10 o 15 minutos.";

function normalizePinCode(value) {
  return String(value ?? "")
    .replace(/\D+/g, "")
    .slice(0, PIN_CODE_LENGTH);
}

export const manageEventAttendancePinSchema = z
  .object({
    durationSeconds: z.coerce.number().optional(),
    durationMinutes: z.coerce.number().optional()
  })
  .transform((value, context) => {
    const rawDurationSeconds =
      value.durationSeconds ??
      (value.durationMinutes === undefined
        ? EVENT_ATTENDANCE_PIN_DEFAULT_DURATION_SECONDS
        : Number(value.durationMinutes) * 60);
    const durationSeconds = normalizeEventAttendancePinDurationSeconds(rawDurationSeconds);

    if (!durationSeconds) {
      context.addIssue({
        code: "custom",
        path: [value.durationSeconds === undefined ? "durationMinutes" : "durationSeconds"],
        message: PIN_DURATION_ERROR_MESSAGE
      });

      return z.NEVER;
    }

    return {
      durationSeconds
    };
  });

export const eventAttendanceCheckInSchema = z.object({
  pinCode: z.preprocess(
    normalizePinCode,
    z.string().length(PIN_CODE_LENGTH, "Introduce un PIN de 6 digitos.")
  )
});

export const eventAttendanceEntryParamsSchema = z.object({
  attendanceId: z.string().uuid("La asistencia indicada no es valida.")
});
