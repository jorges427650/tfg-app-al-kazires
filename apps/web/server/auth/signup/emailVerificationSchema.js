/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/signup/emailVerificationSchema.js
 * Modulo principal: server/auth/signup
 * Rol del fichero: Contrato de validacion del dominio alta backend. Define entradas aceptadas, restricciones, mensajes de error y normalizacion previa.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/auth/shared/policy.js
 * - apps/web/server/auth/shared/identityNormalization.js
 * - apps/web/server/media/imageReference.js
 *
 * Puntos de entrada / bloques principales:
 * - requestSignupPinSchema
 * - verifySignupPinSchema
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { z } from "zod";
import {
  GROUP_EMAIL_DOMAIN,
  isGroupEmail,
  PROFILE_PHOTO_DATA_URL_MAX_LENGTH,
  PUBLIC_SIGNUP_SECTION_CODES
} from "../shared/policy.js";
import {
  normalizePersonName,
  normalizeSectionCode,
  normalizeWhitespace
} from "../shared/identityNormalization.js";
import { buildOptionalManagedImageReferenceSchema } from "../../media/imageReference.js";

const fullNameSchema = z
  .string()
  .transform((value) => normalizePersonName(value))
  .pipe(z.string().min(5, "Introduce nombre y apellidos.").max(120, "El nombre es demasiado largo."));

const emailSchema = z
  .string()
  .transform((value) => value.trim().toLowerCase())
  .pipe(
    z
      .string()
      .email("Introduce un correo válido.")
      .refine(isGroupEmail, `Solo se permiten correos del grupo ${GROUP_EMAIL_DOMAIN}.`)
  );

const birthDateSchema = z
  .string()
  .trim()
  .refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), {
    message: "Introduce una fecha válida."
  })
  .refine((value) => {
    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return date <= today && date.getFullYear() >= 1900;
  }, "Introduce una fecha válida.");

const profilePhotoDataUrlSchema = buildOptionalManagedImageReferenceSchema({
  invalidMessage: "La foto de perfil no tiene un formato válido.",
  maxLength: PROFILE_PHOTO_DATA_URL_MAX_LENGTH,
  tooLargeMessage: "La foto de perfil es demasiado grande."
});

const passwordSchema = z
  .string()
  .min(10, "La contraseña debe tener al menos 10 caracteres.")
  .max(128, "La contraseña es demasiado larga.")
  .refine((value) => /[A-Z]/.test(value), {
    message: "Incluye al menos una letra mayúscula."
  })
  .refine((value) => /[a-z]/.test(value), {
    message: "Incluye al menos una letra minúscula."
  })
  .refine((value) => /\d/.test(value), {
    message: "Incluye al menos un número."
  });

export const requestSignupPinSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  section: z
    .string()
    .transform((value) => normalizeSectionCode(value))
    .refine((value) => PUBLIC_SIGNUP_SECTION_CODES.includes(value), {
      message: "Selecciona una sección válida."
    }),
  birthDate: birthDateSchema,
  profilePhotoDataUrl: profilePhotoDataUrlSchema.nullish().transform((value) => value ?? null),
  legalAccepted: z.boolean().refine((value) => value === true, {
    message: "Debes aceptar la información legal para continuar."
  })
});

export const verifySignupPinSchema = z
  .object({
    email: emailSchema,
    pinCode: z
      .string()
      .transform((value) => normalizeWhitespace(value))
      .pipe(z.string().regex(/^\d{6}$/, "Introduce el PIN de 6 dígitos.")),
    password: passwordSchema,
    confirmPassword: z.string(),
    rememberMe: z.coerce.boolean().default(false)
  })
  .superRefine((value, context) => {
    if (value.password !== value.confirmPassword) {
      context.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Las contraseñas no coinciden."
      });
    }
  });
