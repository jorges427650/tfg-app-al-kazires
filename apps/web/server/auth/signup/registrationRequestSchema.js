/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/signup/registrationRequestSchema.js
 * Modulo principal: server/auth/signup
 * Rol del fichero: Contrato de validacion del dominio alta backend. Define entradas aceptadas, restricciones, mensajes de error y normalizacion previa.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - roleCodes
 * - registrationRequestStatuses
 * - listRegistrationRequestsQuerySchema
 * - approveRegistrationRequestSchema
 * - rejectRegistrationRequestSchema
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { z } from "zod";

export const roleCodes = ["SCOUTER", "COORD_SECCION", "COORD_GRUPO", "MERCH", "ADMIN"];
export const registrationRequestStatuses = ["PENDING", "APPROVED", "REJECTED"];

function normalizeWhitespace(value) {
  return value.replace(/\s+/g, " ").trim();
}

function createNormalizedStringSchema(minLength, minMessage, maxLength, maxMessage) {
  return z
    .string()
    .transform(normalizeWhitespace)
    .pipe(z.string().min(minLength, minMessage).max(maxLength, maxMessage));
}

export const listRegistrationRequestsQuerySchema = z.object({
  status: z
    .string()
    .trim()
    .transform((value) => value.toUpperCase())
    .refine((value) => registrationRequestStatuses.includes(value), {
      message: "El estado solicitado no es valido."
    })
    .default("PENDING"),
  limit: z.coerce.number().int().min(1).max(250).default(25)
});

export const approveRegistrationRequestSchema = z.object({
  roleCodes: z
    .array(
      z.string().trim().refine((value) => roleCodes.includes(value), {
        message: "La lista de roles contiene un valor no permitido."
      })
    )
    .default(["SCOUTER"])
    .transform((values) => Array.from(new Set(["SCOUTER", ...values])))
});

export const rejectRegistrationRequestSchema = z.object({
  reviewReason: createNormalizedStringSchema(
    10,
    "Explica el motivo del rechazo con algo mas de detalle.",
    1000,
    "El motivo del rechazo es demasiado largo."
  )
});
