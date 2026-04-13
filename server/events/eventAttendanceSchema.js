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
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - manageEventAttendancePinSchema
 * - eventAttendanceCheckInSchema
 * - eventAttendanceEntryParamsSchema
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { z } from "zod";
import { appConfig } from "../config/env.js";

const PIN_CODE_LENGTH = 6;

function normalizePinCode(value) {
  return String(value ?? "")
    .replace(/\D+/g, "")
    .slice(0, PIN_CODE_LENGTH);
}

export const manageEventAttendancePinSchema = z.object({
  durationMinutes: z.coerce
    .number()
    .int()
    .min(5, "La ventana minima del PIN es de 5 minutos.")
    .max(
      appConfig.eventAttendancePinMaxDurationMinutes,
      `La ventana maxima del PIN es de ${appConfig.eventAttendancePinMaxDurationMinutes} minutos.`
    )
    .default(appConfig.eventAttendancePinDefaultDurationMinutes)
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
