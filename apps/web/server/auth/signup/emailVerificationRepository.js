/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/signup/emailVerificationRepository.js
 * Modulo principal: server/auth/signup
 * Rol del fichero: Repositorio del alta publica por PIN. Emite codigos temporales, persiste el contexto de registro, valida intentos y crea la cuenta final con sesion activa.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/db/pool.js
 * - apps/web/server/db/runtimeSchemaValidation.js
 * - apps/web/server/config/env.js
 * - apps/web/server/media/mediaStorage.js
 * - apps/web/server/media/imageReference.js
 * - apps/web/server/shared/domainError.js
 * - apps/web/server/auth/session/repository.js
 * - apps/web/server/auth/authorization/bootstrapRepository.js
 *
 * Puntos de entrada / bloques principales:
 * - issueSignupVerificationCode()
 * - verifySignupCodeAndCreateAccount()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { randomInt, randomUUID } from "node:crypto";
import { getDbPool } from "../../db/pool.js";
import { ensureRuntimeDatabaseReady } from "../../db/runtimeSchemaValidation.js";
import { appConfig } from "../../config/env.js";
import { deleteManagedMediaFile, resolveManagedImageReference } from "../../media/mediaStorage.js";
import { isImageDataUrl, isManagedImageReference, normalizeOptionalImageReference } from "../../media/imageReference.js";
import { createDomainError } from "../../shared/domainError.js";
import { notifyAdminUserCreated } from "../../notifications/domainNotifications.js";
import { createSessionForUser } from "../session/repository.js";
import {
  assignRolesToUser,
  getRoleRowsByCode,
  insertUserRecord,
  updateUserRecord
} from "../authorization/bootstrapRepository.js";
import { recordActivePolicyAcceptances } from "./policyAcceptanceRepository.js";
import { normalizeEmailAddress } from "../shared/identityNormalization.js";

let verificationSchemaReadyPromise;
const SIGNUP_PROFILE_PHOTO_MEDIA_CATEGORY = "profiles/photos";

function logSignupPinDeliveryFailure(error, email) {
  console.error("[signup] pin delivery failed", {
    email,
    code: error?.code,
    response: error?.response,
    responseCode: error?.responseCode,
    command: error?.command,
    message: error instanceof Error ? error.message : String(error)
  });
}

async function ensureEmailVerificationSchema() {
  verificationSchemaReadyPromise ??= ensureRuntimeDatabaseReady();
  await verificationSchemaReadyPromise;
}

async function cleanupManagedMediaFiles(imageReferences) {
  const items = Array.isArray(imageReferences) ? imageReferences : [imageReferences];

  await Promise.all(
    items
      .filter(Boolean)
      .map(async (imageReference) => {
        try {
          await deleteManagedMediaFile(imageReference);
        } catch (error) {
          console.error("[signup-media] failed to remove managed image", {
            imageReference,
            message: error instanceof Error ? error.message : String(error)
          });
        }
      })
  );
}

async function resolveSignupProfilePhotoReference(profilePhotoDataUrl, createdImageReferences) {
  const normalizedValue = normalizeOptionalImageReference(profilePhotoDataUrl);

  if (!normalizedValue) {
    return null;
  }

  const nextReference = await resolveManagedImageReference({
    value: normalizedValue,
    category: SIGNUP_PROFILE_PHOTO_MEDIA_CATEGORY
  });

  if (isImageDataUrl(normalizedValue) && nextReference) {
    createdImageReferences.push(nextReference);
  }

  return nextReference;
}

function generatePinCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

async function getScouterRole(connection) {
  const [role] = await getRoleRowsByCode(connection, ["SCOUTER"]);

  if (!role) {
    throw createDomainError("ROLE_CATALOG_INCOMPLETE", "No se ha encontrado el rol base SCOUTER.", 500);
  }

  return role;
}

async function findExistingUserByEmailForUpdate(connection, email) {
  const normalizedEmail = normalizeEmailAddress(email);
  const [rows] = await connection.execute(
    `
      SELECT
        user_id AS userId,
        email,
        profile_photo_data_url AS profilePhotoDataUrl,
        is_active AS isActive
      FROM users
      WHERE email = ?
      LIMIT 1
      FOR UPDATE
    `,
    [normalizedEmail]
  );

  return rows[0] ?? null;
}

async function getLatestVerificationForEmailForUpdate(connection, email) {
  const normalizedEmail = normalizeEmailAddress(email);
  const [rows] = await connection.execute(
    `
      SELECT
        verification_id AS verificationId,
        requested_profile_photo_data_url AS profilePhotoDataUrl,
        consumed_at AS consumedAt,
        revoked_at AS revokedAt,
        created_at AS createdAt
      FROM email_verification_codes
      WHERE email = ?
      ORDER BY created_at DESC
      LIMIT 1
      FOR UPDATE
    `,
    [normalizedEmail]
  );

  return rows[0] ?? null;
}

export async function issueSignupVerificationCode({
  fullName,
  email,
  section,
  birthDate,
  profilePhotoDataUrl,
  hashCode,
  sendCode
}) {
  await ensureEmailVerificationSchema();
  const normalizedEmail = normalizeEmailAddress(email);
  const verificationId = randomUUID();
  const pinCode = generatePinCode();
  const expiresAt = new Date(Date.now() + appConfig.emailPinTtlMinutes * 60 * 1000);
  const legalAcceptedAt = new Date();
  const codeHash = await hashCode(pinCode);
  const connection = await getDbPool().getConnection();
  const createdImageReferences = [];
  const replacedImageReferences = [];

  try {
    await connection.beginTransaction();

    const existingUser = await findExistingUserByEmailForUpdate(connection, normalizedEmail);

    if (existingUser?.isActive) {
      await connection.commit();
      return {
        accepted: true
      };
    }

    const latestVerification = await getLatestVerificationForEmailForUpdate(connection, normalizedEmail);

    if (latestVerification && !latestVerification.consumedAt && !latestVerification.revokedAt) {
      const createdAtMs = new Date(latestVerification.createdAt).getTime();
      const cooldownMs = appConfig.emailPinResendCooldownSeconds * 1000;

      if (Number.isFinite(createdAtMs) && Date.now() - createdAtMs < cooldownMs) {
        throw createDomainError(
          "EMAIL_VERIFICATION_RESEND_COOLDOWN",
          "Ya hemos enviado un PIN hace muy poco. Espera un momento antes de pedir otro.",
          429
        );
      }
    }

    await connection.execute(
      `
        UPDATE email_verification_codes
        SET revoked_at = ?
        WHERE email = ?
          AND consumed_at IS NULL
          AND revoked_at IS NULL
      `,
      [new Date(), normalizedEmail]
    );

    const nextProfilePhotoDataUrl = await resolveSignupProfilePhotoReference(
      profilePhotoDataUrl,
      createdImageReferences
    );

    await connection.execute(
      `
        INSERT INTO email_verification_codes (
          verification_id,
          email,
          requested_full_name,
          requested_section_code,
          requested_birth_date,
          requested_profile_photo_data_url,
          legal_accepted_at,
          code_hash,
          attempts_count,
          max_attempts,
          expires_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
      `,
      [
        verificationId,
        normalizedEmail,
        fullName,
        section,
        birthDate,
        nextProfilePhotoDataUrl,
        legalAcceptedAt,
        codeHash,
        appConfig.emailPinMaxAttempts,
        expiresAt
      ]
    );

    await connection.commit();

    if (
      latestVerification?.profilePhotoDataUrl &&
      latestVerification.profilePhotoDataUrl !== nextProfilePhotoDataUrl &&
      isManagedImageReference(latestVerification.profilePhotoDataUrl)
    ) {
      replacedImageReferences.push(latestVerification.profilePhotoDataUrl);
    }
  } catch (error) {
    await connection.rollback();
    await cleanupManagedMediaFiles(createdImageReferences);
    throw error;
  } finally {
    connection.release();
  }

  await cleanupManagedMediaFiles(replacedImageReferences);

  try {
    await sendCode({
      email: normalizedEmail,
      fullName,
      pinCode,
      expiresAt
    });
  } catch (error) {
    if (!appConfig.isProduction) {
      throw error;
    }

    logSignupPinDeliveryFailure(error, normalizedEmail);
  }

  return {
    accepted: true
  };
}

export async function verifySignupCodeAndCreateAccount({
  email,
  pinCode,
  passwordHash,
  rememberMe,
  sessionContext = null,
  verifyCode
}) {
  await ensureEmailVerificationSchema();
  const connection = await getDbPool().getConnection();
  const createdImageReferences = [];
  const replacedImageReferences = [];
  let createdUserNotificationPayload = null;
  let result;

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `
        SELECT
          verification_id AS verificationId,
          requested_full_name AS fullName,
          requested_section_code AS section,
          requested_birth_date AS birthDate,
          requested_profile_photo_data_url AS profilePhotoDataUrl,
          legal_accepted_at AS legalAcceptedAt,
          code_hash AS codeHash,
          attempts_count AS attemptsCount,
          max_attempts AS maxAttempts,
          expires_at AS expiresAt,
          consumed_at AS consumedAt,
          revoked_at AS revokedAt
        FROM email_verification_codes
        WHERE email = ?
        ORDER BY created_at DESC
        LIMIT 1
        FOR UPDATE
      `,
      [email]
    );

    const verification = rows[0] ?? null;

    if (!verification || verification.consumedAt || verification.revokedAt) {
      throw createDomainError(
        "EMAIL_VERIFICATION_CODE_INVALID",
      "El PIN no es válido o ya no está disponible.",
        400
      );
    }

    if (new Date(verification.expiresAt).getTime() <= Date.now()) {
      await connection.execute(
        `
          UPDATE email_verification_codes
          SET revoked_at = ?
          WHERE verification_id = ?
        `,
        [new Date(), verification.verificationId]
      );

      throw createDomainError(
        "EMAIL_VERIFICATION_CODE_EXPIRED",
        "El PIN ha caducado. Solicita uno nuevo para continuar.",
        410
      );
    }

    const isValidPin = await verifyCode(pinCode, verification.codeHash);

    if (!isValidPin) {
      const nextAttempts = Number(verification.attemptsCount) + 1;
      const shouldRevoke = nextAttempts >= Number(verification.maxAttempts);

      await connection.execute(
        `
          UPDATE email_verification_codes
          SET
            attempts_count = ?,
            revoked_at = CASE WHEN ? THEN ? ELSE revoked_at END
          WHERE verification_id = ?
        `,
        [nextAttempts, shouldRevoke, shouldRevoke ? new Date() : null, verification.verificationId]
      );

      throw createDomainError(
        shouldRevoke ? "EMAIL_VERIFICATION_CODE_BLOCKED" : "EMAIL_VERIFICATION_CODE_INVALID",
        shouldRevoke
          ? "Se ha bloqueado este PIN por demasiados intentos fallidos. Solicita uno nuevo."
          : "El PIN introducido no es correcto.",
        shouldRevoke ? 429 : 400
      );
    }

    const existingUser = await findExistingUserByEmailForUpdate(connection, email);

    if (existingUser?.isActive) {
      throw createDomainError(
        "EMAIL_ALREADY_REGISTERED",
      "Ya existe una cuenta activa para este correo. Inicia sesión con tu contraseña.",
        409
      );
    }

    const now = new Date();
    const userId = existingUser?.userId ?? randomUUID();
    const scouterRole = await getScouterRole(connection);
    const nextProfilePhotoDataUrl = await resolveSignupProfilePhotoReference(
      verification.profilePhotoDataUrl,
      createdImageReferences
    );

    if (existingUser?.userId) {
      await updateUserRecord(connection, {
        userId: existingUser.userId,
        fullName: verification.fullName,
        sectionCode: verification.section,
        birthDate: verification.birthDate,
        profilePhotoDataUrl: nextProfilePhotoDataUrl,
        isActive: true,
        passwordHash,
        passwordSetAt: now,
        emailVerifiedAt: now
      });
    } else {
      await insertUserRecord(connection, {
        userId,
        fullName: verification.fullName,
        email,
        sectionCode: verification.section,
        birthDate: verification.birthDate,
        profilePhotoDataUrl: nextProfilePhotoDataUrl,
        isActive: true,
        passwordHash,
        passwordSetAt: now,
        emailVerifiedAt: now
      });
    }

    await assignRolesToUser(connection, userId, [scouterRole]);

    await recordActivePolicyAcceptances({
      connection,
      userId,
      acceptedAt: verification.legalAcceptedAt ?? now,
      source: "SIGNUP"
    });

    await connection.execute(
      `
        UPDATE email_verification_codes
        SET
          consumed_at = ?,
          verified_user_id = ?
        WHERE verification_id = ?
      `,
      [now, userId, verification.verificationId]
    );

    const createdSession = await createSessionForUser({
      connection,
      userId,
      rememberMe,
      sessionContext
    });

    await connection.commit();

    createdUserNotificationPayload = {
      userId,
      fullName: verification.fullName,
      email
    };

    if (
      existingUser?.profilePhotoDataUrl &&
      existingUser.profilePhotoDataUrl !== nextProfilePhotoDataUrl &&
      isManagedImageReference(existingUser.profilePhotoDataUrl)
    ) {
      replacedImageReferences.push(existingUser.profilePhotoDataUrl);
    }

    result = {
      sessionToken: createdSession.rawToken,
      maxAgeSeconds: createdSession.maxAgeSeconds
    };
  } catch (error) {
    await connection.rollback();
    await cleanupManagedMediaFiles(createdImageReferences);
    throw error;
  } finally {
    connection.release();
  }

  await cleanupManagedMediaFiles(replacedImageReferences);
  await notifyAdminUserCreated(createdUserNotificationPayload);
  return result;
}
