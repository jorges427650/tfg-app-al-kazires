/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/session/schema.js
 * Modulo principal: server/auth/session
 * Rol del fichero: Contrato de validacion del dominio sesion backend. Define entradas aceptadas, restricciones, mensajes de error y normalizacion previa.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/auth/shared/policy.js
 * - apps/web/server/media/imageReference.js
 * - apps/web/server/auth/authorization/roleCatalog.js
 *
 * Puntos de entrada / bloques principales:
 * - loginWithPasswordSchema
 * - requestPasswordResetSchema
 * - setupPasswordSchema
 * - resetPasswordSchema
 * - bootstrapAdminSchema
 * - OPERATIONAL_STATUS_CODES
 * - updateOwnProfileSchema
 * - changeOwnPasswordSchema
 * - updateOwnNotificationPreferencesSchema
 * - sessionIdParamsSchema
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { z } from "zod";
import {
  GROUP_EMAIL_DOMAIN,
  isGroupEmail,
  PROFILE_BANNER_DATA_URL_MAX_LENGTH,
  PROFILE_PHOTO_DATA_URL_MAX_LENGTH
} from "../shared/policy.js";
import { buildOptionalManagedImageReferenceSchema } from "../../media/imageReference.js";
import { roleCatalog } from "../authorization/roleCatalog.js";

function normalizeWhitespace(value) {
  return value.replace(/\s+/g, " ").trim();
}

function createNormalizedStringSchema(schema) {
  return z.string().transform(normalizeWhitespace).pipe(schema);
}

function createGroupEmailSchema(refineMessage) {
  return z
    .string()
    .transform((value) => value.trim().toLowerCase())
    .pipe(
      z
        .string()
        .email("Introduce un correo valido.")
        .refine(isGroupEmail, refineMessage)
    );
}

function withFieldMatchValidation(schema, { valueField, confirmationField, message }) {
  return schema.superRefine((value, context) => {
    if (value[valueField] !== value[confirmationField]) {
      context.addIssue({
        code: "custom",
        path: [confirmationField],
        message
      });
    }
  });
}

function createPasswordTokenFlowSchema(tokenMessage) {
  return withFieldMatchValidation(
    z.object({
      token: z.string().min(20, tokenMessage),
      password: passwordSchema,
      confirmPassword: z.string(),
      rememberMe: z.coerce.boolean().default(false)
    }),
    {
      valueField: "password",
      confirmationField: "confirmPassword",
      message: "Las contrasenas no coinciden."
    }
  );
}

const passwordSchema = z
  .string()
  .min(10, "La contrasena debe tener al menos 10 caracteres.")
  .max(128, "La contrasena es demasiado larga.")
  .refine((value) => /[A-Z]/.test(value), {
    message: "Incluye al menos una letra mayuscula."
  })
  .refine((value) => /[a-z]/.test(value), {
    message: "Incluye al menos una letra minuscula."
  })
  .refine((value) => /\d/.test(value), {
    message: "Incluye al menos un numero."
  });

const groupEmailSchema = createGroupEmailSchema(
  `Solo se permiten correos del grupo ${GROUP_EMAIL_DOMAIN}.`
);

export const loginWithPasswordSchema = z.object({
  email: groupEmailSchema,
  password: z.string().min(1, "Introduce tu contrasena."),
  rememberMe: z.coerce.boolean().default(false)
});

export const requestPasswordResetSchema = z.object({
  email: groupEmailSchema
});

export const setupPasswordSchema = createPasswordTokenFlowSchema(
  "El token de activacion no es valido."
);

export const resetPasswordSchema = createPasswordTokenFlowSchema(
  "El token de recuperacion no es valido."
);

export const bootstrapAdminSchema = z.object({
  fullName: createNormalizedStringSchema(
    z.string().min(5, "Introduce un nombre completo valido.").max(120)
  ),
  email: createGroupEmailSchema(
    `El correo de administracion debe terminar en ${GROUP_EMAIL_DOMAIN}.`
  ),
  password: passwordSchema,
  section: z.string().trim().min(1).max(32).default("kraal")
});

const profilePhotoDataUrlSchema = buildOptionalManagedImageReferenceSchema({
  invalidMessage: "La foto de perfil no tiene un formato valido.",
  maxLength: PROFILE_PHOTO_DATA_URL_MAX_LENGTH,
  tooLargeMessage: "La foto de perfil es demasiado grande."
});

const profileBannerDataUrlSchema = buildOptionalManagedImageReferenceSchema({
  invalidMessage: "El banner no tiene un formato valido.",
  maxLength: PROFILE_BANNER_DATA_URL_MAX_LENGTH,
  tooLargeMessage: "El banner es demasiado grande."
});

const profileStatusTextSchema = z.preprocess(
  (value) => {
    if (typeof value !== "string") {
      return value;
    }

    const trimmed = normalizeWhitespace(value);
    return trimmed.length ? trimmed : null;
  },
  z
    .string()
    .trim()
    .min(1, "Escribe un estado valido.")
    .max(160, "El estado es demasiado largo.")
    .nullable()
);

export const OPERATIONAL_STATUS_CODES = ["ACTIVE", "PAUSED", "INACTIVE"];
const MANAGED_ROLE_CODES = roleCatalog.map((role) => role.code);

const operationalStatusCodeSchema = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .refine((value) => OPERATIONAL_STATUS_CODES.includes(value), {
    message: "Selecciona un estado operativo valido."
  });

export const updateOwnProfileSchema = z.object({
  profilePhotoDataUrl: profilePhotoDataUrlSchema.optional(),
  profileBannerDataUrl: profileBannerDataUrlSchema.optional(),
  profileStatusText: profileStatusTextSchema.optional()
});

export const changeOwnPasswordSchema = withFieldMatchValidation(
  z.object({
    currentPassword: z.string().min(1, "Introduce tu contrasena actual."),
    nextPassword: passwordSchema,
    confirmNextPassword: z.string(),
    revokeOtherSessions: z.coerce.boolean().default(true)
  }),
  {
    valueField: "nextPassword",
    confirmationField: "confirmNextPassword",
    message: "Las contrasenas no coinciden."
  }
);

export const updateOwnNotificationPreferencesSchema = z.object({
  notificationsEmailEnabled: z.coerce.boolean().default(true),
  notificationsEventUpdatesEnabled: z.coerce.boolean().default(true),
  notificationsMerchUpdatesEnabled: z.coerce.boolean().default(false)
});

export const sessionIdParamsSchema = z.object({
  sessionId: z.string().uuid("La sesion indicada no es valida.")
});

export const adminUserIdParamsSchema = z.object({
  userId: z.string().uuid("El usuario indicado no es valido.")
});

export const adminUsersQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(250).default(100)
});

export const updateAdminUserOperationalStatusSchema = z.object({
  operationalStatusCode: operationalStatusCodeSchema
});

export const updateAdminUserSectionSchema = z.object({
  section: z
    .string()
    .trim()
    .min(1, "Selecciona una seccion valida.")
    .max(32, "La seccion indicada no es valida.")
});

export const updateAdminUserRolesSchema = z.object({
  roleCodes: z
    .array(
      z
        .string()
        .trim()
        .transform((value) => value.toUpperCase())
        .refine((value) => MANAGED_ROLE_CODES.includes(value), {
          message: "Selecciona un rol valido."
        })
    )
    .min(1, "Selecciona al menos un rol.")
});
