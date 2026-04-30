/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/events/eventSchema.js
 * Modulo principal: server/events
 * Rol del fichero: Contrato de validacion del dominio eventos backend. Define entradas aceptadas, restricciones, mensajes de error y normalizacion previa.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 * - apps/web/domain/events/eventCatalog.js
 * - apps/web/domain/organization/sectionCatalog.js
 *
 * Puntos de entrada / bloques principales:
 * - createEventSchema
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { z } from "zod";
import { appConfig } from "../config/env.js";
import { EVENT_TYPES } from "../../domain/events/eventCatalog.js";
import { EVENT_SCOPE_CODES } from "../../domain/organization/sectionCatalog.js";

const EVENT_TYPE_CODES = EVENT_TYPES.map((eventType) => eventType.code);

function normalizeWhitespace(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeOptionalString(value) {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
}

function isAllowedCoverImage(value) {
  if (value.startsWith("/")) {
    return true;
  }

  if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(value)) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.origin === new URL(appConfig.appUrl).origin;
  } catch {
    return false;
  }
}

function getIsoYear(value) {
  const match = /^([+-]?\d{4,})-/.exec(String(value ?? "").trim());

  if (!match) {
    return null;
  }

  return Number(match[1]);
}

const isoDatetimeSchema = z
  .string()
  .datetime({ offset: true, message: "Introduce una fecha y hora válidas." });

const optionalUrlSchema = z.preprocess(
  (value) => normalizeOptionalString(value) ?? null,
  z
    .string()
    .max(450_000, "La imagen de portada es demasiado grande.")
    .refine(isAllowedCoverImage, {
      message: "Usa una ruta interna (`/img/...`), una URL del propio dominio o una imagen en data URL."
    })
    .nullable()
);

export const createEventSchema = z
  .object({
    title: z
      .string()
      .transform(normalizeWhitespace)
      .pipe(z.string().min(5, "Introduce un nombre más descriptivo.").max(120, "El nombre es demasiado largo.")),
    eventType: z.string().trim().refine((value) => EVENT_TYPE_CODES.includes(value), {
      message: "Selecciona un tipo de evento válido."
    }),
    shortDescription: z
      .string()
      .optional()
      .transform((value) => normalizeWhitespace(value ?? ""))
      .pipe(z.string().max(220, "El subtítulo es demasiado largo.")),
    longDescription: z
      .string()
      .optional()
      .transform((value) => normalizeWhitespace(value ?? ""))
      .pipe(z.string().max(4000, "La descripción es demasiado larga.")),
    locationText: z
      .string()
      .transform(normalizeWhitespace)
      .pipe(z.string().min(4, "Indica dónde se celebra el evento.").max(160, "La ubicación es demasiado larga.")),
    coverImageUrl: optionalUrlSchema,
    startsAt: isoDatetimeSchema,
    endsAt: isoDatetimeSchema,
    sectionScope: z.preprocess(
      (value) => normalizeOptionalString(value) ?? null,
      z
        .string()
        .refine((value) => EVENT_SCOPE_CODES.includes(value), {
          message: "Selecciona una sección válida."
        })
        .nullable()
    ),
    coinReward: z.coerce.number().int().min(0, "Las coins no pueden ser negativas.").max(250, "El tope v1 es 250 coins."),
    isPublished: z.coerce.boolean().default(true)
  })
  .superRefine((value, context) => {
    const startsAt = new Date(value.startsAt);
    const endsAt = new Date(value.endsAt);
    const startsYear = getIsoYear(value.startsAt);
    const endsYear = getIsoYear(value.endsAt);

    if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
      return;
    }

    if ((startsYear && startsYear > 9999) || (endsYear && endsYear > 9999)) {
      context.addIssue({
        code: "custom",
        path: startsYear && startsYear > 9999 ? ["startsAt"] : ["endsAt"],
        message: "El ano maximo permitido es 9999."
      });
    }

    if (endsAt.getTime() <= startsAt.getTime()) {
      context.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "La fecha de fin debe ser posterior al inicio."
      });
    }
  });
