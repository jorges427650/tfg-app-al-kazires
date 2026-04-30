/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/session/repository.js
 * Modulo principal: server/auth/session
 * Rol del fichero: Repositorio principal del subdominio de sesion. Agrupa lectura/escritura de sesiones, login, perfil propio, administracion de usuarios y tokens de activacion o recuperacion.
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
 * - apps/web/server/auth/authorization/bootstrapRepository.js
 * - apps/web/server/auth/shared/identityNormalization.js
 *
 * Puntos de entrada / bloques principales:
 * - createSessionForUser()
 * - createPasswordSetupTokenForUser()
 * - requestPasswordReset()
 * - setupPasswordAndCreateSession()
 * - resetPasswordAndCreateSession()
 * - loginWithPasswordAndRemember()
 * - getSessionFromToken()
 * - getOwnProfileMediaForUser()
 * - revokeSessionByToken()
 * - updateOwnNotificationPreferencesForUser()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { randomUUID } from "node:crypto";
import { getDbPool } from "../../db/pool.js";
import { ensureRuntimeDatabaseReady } from "../../db/runtimeSchemaValidation.js";
import { appConfig } from "../../config/env.js";
import {
  deleteManagedMediaFile,
  resolveManagedImageReference
} from "../../media/mediaStorage.js";
import {
  isImageDataUrl,
  isManagedImageReference,
  normalizeOptionalImageReference
} from "../../media/imageReference.js";
import { resolveReadableImageReference } from "../../media/readableImageReference.js";
import { notifyAdminUserDeleted } from "../../notifications/domainNotifications.js";
import { createDomainError } from "../../shared/domainError.js";
import {
  assignRolesToUser,
  getRoleRowsByCode,
  insertUserRecord,
  listRoleCodesForUser
} from "../authorization/bootstrapRepository.js";
import {
  normalizeEmailAddress,
  normalizePersonName,
  normalizeSectionCode
} from "../shared/identityNormalization.js";
import { generateOpaqueToken, hashOpaqueToken } from "../password-reset/passwordSecurity.js";

const DEFAULT_SESSION_SECONDS = 24 * 60 * 60;
const REMEMBER_SESSION_SECONDS = 30 * 24 * 60 * 60;
const INITIAL_PASSWORD_SETUP_SECONDS = 72 * 60 * 60;
const PASSWORD_RESET_SECONDS = appConfig.passwordResetTtlMinutes * 60;
const VALID_OPERATIONAL_STATUS_CODES = new Set(["ACTIVE", "PAUSED", "INACTIVE"]);
const MANAGED_ROLE_CODES = new Set(["SCOUTER", "COORD_SECCION", "COORD_GRUPO", "MERCH", "ADMIN"]);
const ADMIN_USER_DELETION_REASON = "ADMIN_REMOVED";
const PROFILE_PHOTO_MEDIA_CATEGORY = "profiles/photos";
const PROFILE_BANNER_MEDIA_CATEGORY = "profiles/banners";
const USER_PRESENCE_ONLINE_MS = 5 * 60 * 1000;
const USER_PRESENCE_RECENT_MS = 30 * 60 * 1000;

let authSessionSchemaReadyPromise;

// Normalization helpers keep every auth mutation aligned on the same status,
// role and client-context rules before touching persistence.
function normalizeOperationalStatusCode(value, fallback = "ACTIVE") {
  const normalized = String(value ?? "")
    .trim()
    .toUpperCase();

  if (VALID_OPERATIONAL_STATUS_CODES.has(normalized)) {
    return normalized;
  }

  return fallback;
}

function normalizeManagedRoleCodes(roleCodes) {
  return Array.from(
    new Set(
      (Array.isArray(roleCodes) ? roleCodes : [])
        .map((roleCode) => String(roleCode ?? "").trim().toUpperCase())
        .filter(Boolean)
    )
  );
}

function sanitizeSessionContext(sessionContext = null) {
  if (!sessionContext || typeof sessionContext !== "object") {
    return {
      userAgent: null,
      ipAddress: null
    };
  }

  const userAgent =
    typeof sessionContext.userAgent === "string" && sessionContext.userAgent.trim().length
      ? sessionContext.userAgent.trim().slice(0, 255)
      : null;
  const ipAddress =
    typeof sessionContext.ipAddress === "string" && sessionContext.ipAddress.trim().length
      ? sessionContext.ipAddress.trim().slice(0, 64)
      : null;

  return {
    userAgent,
    ipAddress
  };
}

export function resolveUserPresenceState({
  activeSessionCount = 0,
  activeSessionLastSeenAt = null,
  now = new Date()
} = {}) {
  const normalizedActiveSessionCount = Math.max(0, Number(activeSessionCount) || 0);
  const lastSeenAt = activeSessionLastSeenAt ? new Date(activeSessionLastSeenAt) : null;
  const lastSeenTimestamp = lastSeenAt?.getTime() ?? Number.NaN;
  const hasValidLastSeen = !Number.isNaN(lastSeenTimestamp);
  const activeSessionLastSeenAtIso = hasValidLastSeen ? lastSeenAt.toISOString() : null;

  if (!normalizedActiveSessionCount || !hasValidLastSeen) {
    return {
      presenceStatus: "OFFLINE",
      isOnline: false,
      activeSessionCount: normalizedActiveSessionCount,
      activeSessionLastSeenAt: activeSessionLastSeenAtIso
    };
  }

  const nowTimestamp = now instanceof Date ? now.getTime() : new Date(now).getTime();
  const safeNowTimestamp = Number.isNaN(nowTimestamp) ? Date.now() : nowTimestamp;
  const ageMs = Math.max(0, safeNowTimestamp - lastSeenTimestamp);
  const presenceStatus =
    ageMs <= USER_PRESENCE_ONLINE_MS
      ? "ONLINE"
      : ageMs <= USER_PRESENCE_RECENT_MS
        ? "RECENT"
        : "OFFLINE";

  return {
    presenceStatus,
    isOnline: presenceStatus === "ONLINE",
    activeSessionCount: normalizedActiveSessionCount,
    activeSessionLastSeenAt: activeSessionLastSeenAtIso
  };
}

function mapNotificationPreferences(user) {
  return {
    notificationsEmailEnabled: Boolean(user.notificationsEmailEnabled),
    notificationsEventUpdatesEnabled: Boolean(user.notificationsEventUpdatesEnabled),
    notificationsMerchUpdatesEnabled: Boolean(user.notificationsMerchUpdatesEnabled)
  };
}

function mapDateOnlyValue(value) {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value.slice(0, 10);
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Session reads update the denormalized "last active" column so admin tooling
// can list recent activity without aggregating the session table on every page load.
async function touchUserLastActiveAt(connection, userId, lastActiveAt) {
  if (!userId || !lastActiveAt) {
    return;
  }

  await connection.execute(
    `
      UPDATE users
      SET last_active_at = CASE
        WHEN last_active_at IS NULL OR last_active_at < ? THEN ?
        ELSE last_active_at
      END
      WHERE user_id = ?
      LIMIT 1
    `,
    [lastActiveAt, lastActiveAt, userId]
  );
}

function resolveProfileStatus(user) {
  if (!user?.isActive) {
    return "INACTIVE";
  }

  if (!user?.passwordSetAt) {
    return "PENDING_SETUP";
  }

  return "ACTIVE";
}

function logPasswordResetDeliveryFailure(error, email) {
  console.error("[auth] password reset delivery failed", {
    email,
    code: error?.code,
    response: error?.response,
    responseCode: error?.responseCode,
    command: error?.command,
    message: error instanceof Error ? error.message : String(error)
  });
}

async function ensureAuthSessionSchema() {
  authSessionSchemaReadyPromise ??= ensureRuntimeDatabaseReady();
  await authSessionSchemaReadyPromise;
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
          console.error("[auth-media] failed to remove managed image", {
            imageReference,
            message: error instanceof Error ? error.message : String(error)
          });
        }
      })
  );
}

async function materializeLegacyUserMediaReferences(connection, user) {
  if (!user?.userId) {
    return user;
  }

  const createdImageReferences = [];

  try {
    let nextProfilePhotoDataUrl = normalizeOptionalImageReference(user.profilePhotoDataUrl);
    let nextProfileBannerDataUrl = normalizeOptionalImageReference(user.profileBannerDataUrl);

    if (isImageDataUrl(nextProfilePhotoDataUrl)) {
      nextProfilePhotoDataUrl = await resolveManagedImageReference({
        value: nextProfilePhotoDataUrl,
        category: PROFILE_PHOTO_MEDIA_CATEGORY,
        fileNameBase: user.userId
      });
      createdImageReferences.push(nextProfilePhotoDataUrl);
    }

    if (isImageDataUrl(nextProfileBannerDataUrl)) {
      nextProfileBannerDataUrl = await resolveManagedImageReference({
        value: nextProfileBannerDataUrl,
        category: PROFILE_BANNER_MEDIA_CATEGORY,
        fileNameBase: user.userId
      });
      createdImageReferences.push(nextProfileBannerDataUrl);
    }

    if (
      nextProfilePhotoDataUrl === user.profilePhotoDataUrl &&
      nextProfileBannerDataUrl === user.profileBannerDataUrl
    ) {
      return user;
    }

    await connection.execute(
      `
        UPDATE users
        SET
          profile_photo_data_url = ?,
          profile_banner_data_url = ?
        WHERE user_id = ?
        LIMIT 1
      `,
      [nextProfilePhotoDataUrl, nextProfileBannerDataUrl, user.userId]
    );

    return {
      ...user,
      profilePhotoDataUrl: nextProfilePhotoDataUrl,
      profileBannerDataUrl: nextProfileBannerDataUrl
    };
  } catch (error) {
    await cleanupManagedMediaFiles(createdImageReferences);
    console.error("[auth-media] failed to materialize legacy user images", {
      userId: user.userId,
      message: error instanceof Error ? error.message : String(error)
    });
    return user;
  }
}

async function resolveNextManagedUserImageReference({ value, category, fileNameBase, createdImageReferences }) {
  const normalizedValue = normalizeOptionalImageReference(value);

  if (!normalizedValue) {
    return null;
  }

  const nextReference = await resolveManagedImageReference({
    value: normalizedValue,
    category,
    fileNameBase
  });

  if (isImageDataUrl(normalizedValue) && nextReference && !fileNameBase) {
    createdImageReferences.push(nextReference);
  }

  return nextReference;
}

async function getRoleCodesForUser(connection, userId) {
  return listRoleCodesForUser(connection, userId);
}

async function getUserById(connection, userId, { forUpdate = false, materializeLegacyMedia = false } = {}) {
  const [rows] = await connection.execute(
    `
      SELECT
        user_id AS userId,
        full_name AS fullName,
        email,
        section_code AS section,
        birth_date AS birthDate,
        profile_photo_data_url AS profilePhotoDataUrl,
        profile_banner_data_url AS profileBannerDataUrl,
        profile_status_text AS profileStatusText,
        operational_status_code AS operationalStatusCode,
        coin_balance AS coinBalance,
        notifications_email_enabled AS notificationsEmailEnabled,
        notifications_event_updates_enabled AS notificationsEventUpdatesEnabled,
        notifications_merch_updates_enabled AS notificationsMerchUpdatesEnabled,
        is_active AS isActive,
        password_hash AS passwordHash,
        password_set_at AS passwordSetAt,
        updated_at AS updatedAt,
        created_at AS joinedAt
      FROM users
      WHERE user_id = ?
      LIMIT 1
      ${forUpdate ? "FOR UPDATE" : ""}
    `,
    [userId]
  );

  const user = rows[0] ?? null;

  if (!user || !materializeLegacyMedia) {
    return user;
  }

  return materializeLegacyUserMediaReferences(connection, user);
}

async function getUserByEmail(connection, email, { forUpdate = false, materializeLegacyMedia = false } = {}) {
  const normalizedEmail = normalizeEmailAddress(email);
  const [rows] = await connection.execute(
    `
      SELECT
        user_id AS userId,
        full_name AS fullName,
        email,
        section_code AS section,
        birth_date AS birthDate,
        profile_photo_data_url AS profilePhotoDataUrl,
        profile_banner_data_url AS profileBannerDataUrl,
        profile_status_text AS profileStatusText,
        operational_status_code AS operationalStatusCode,
        coin_balance AS coinBalance,
        notifications_email_enabled AS notificationsEmailEnabled,
        notifications_event_updates_enabled AS notificationsEventUpdatesEnabled,
        notifications_merch_updates_enabled AS notificationsMerchUpdatesEnabled,
        is_active AS isActive,
        password_hash AS passwordHash,
        password_set_at AS passwordSetAt,
        email_verified_at AS emailVerifiedAt,
        updated_at AS updatedAt,
        created_at AS joinedAt
      FROM users
      WHERE email = ?
      LIMIT 1
      ${forUpdate ? "FOR UPDATE" : ""}
    `,
    [normalizedEmail]
  );

  const user = rows[0] ?? null;

  if (!user || !materializeLegacyMedia) {
    return user;
  }

  return materializeLegacyUserMediaReferences(connection, user);
}

function mapInlineProfileMediaPayload(user) {
  return {
    profilePhotoDataUrl: user?.profilePhotoDataUrl ?? null,
    profileBannerDataUrl: user?.profileBannerDataUrl ?? null
  };
}

async function resolveReadableProfileMediaReference(imageReference, updatedAt) {
  return resolveReadableImageReference(imageReference, updatedAt);
}

async function mapProfileMediaPayload(user) {
  const [profilePhotoDataUrl, profileBannerDataUrl] = await Promise.all([
    resolveReadableProfileMediaReference(user?.profilePhotoDataUrl, user?.updatedAt),
    resolveReadableProfileMediaReference(user?.profileBannerDataUrl, user?.updatedAt)
  ]);

  return {
    profilePhotoDataUrl,
    profileBannerDataUrl
  };
}

function mapSessionPayload(user, roleCodes, session, { includeMedia = false } = {}) {
  const payload = {
    userId: user.userId,
    fullName: user.fullName,
    email: user.email,
    section: user.section,
    birthDate: mapDateOnlyValue(user.birthDate),
    joinedAt: user.joinedAt ? new Date(user.joinedAt).toISOString() : null,
    profileStatusText: user.profileStatusText ?? null,
    operationalStatusCode: normalizeOperationalStatusCode(
      user.operationalStatusCode,
      user.isActive ? "ACTIVE" : "INACTIVE"
    ),
    coinBalance: Number(user.coinBalance ?? 0),
    notificationPreferences: mapNotificationPreferences(user),
    profileStatus: resolveProfileStatus(user),
    roleCodes,
    session: {
      sessionId: session.sessionId,
      rememberMe: session.rememberMe,
      expiresAt: session.expiresAt
    }
  };

  if (includeMedia) {
    Object.assign(payload, mapInlineProfileMediaPayload(user));
  }

  return payload;
}

// Token/session writes are centralized here because login, signup verification,
// password setup and password reset all converge on the same session model.
async function createSessionForUserConnection(connection, userId, rememberMe, sessionContext = null) {
  const sessionId = randomUUID();
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashOpaqueToken(rawToken);
  const maxAgeSeconds = rememberMe ? REMEMBER_SESSION_SECONDS : DEFAULT_SESSION_SECONDS;
  const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000);
  const lastSeenAt = new Date();
  const clientContext = sanitizeSessionContext(sessionContext);

  await connection.execute(
    `
      INSERT INTO user_sessions (
        session_id,
        user_id,
        session_token_hash,
        remember_me,
        user_agent,
        ip_address,
        expires_at,
        last_seen_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      sessionId,
      userId,
      tokenHash,
      rememberMe,
      clientContext.userAgent,
      clientContext.ipAddress,
      expiresAt,
      lastSeenAt
    ]
  );

  await touchUserLastActiveAt(connection, userId, lastSeenAt);

  return {
    rawToken,
    maxAgeSeconds,
    session: {
      sessionId,
      rememberMe,
      expiresAt: expiresAt.toISOString()
    }
  };
}

export async function createSessionForUser({
  connection,
  userId,
  rememberMe = false,
  sessionContext = null
}) {
  await ensureAuthSessionSchema();
  return createSessionForUserConnection(connection, userId, rememberMe, sessionContext);
}

export async function createPasswordSetupTokenForUser(userId) {
  await ensureAuthSessionSchema();

  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();

    const user = await getUserById(connection, userId);

    if (!user || !user.isActive) {
      throw createDomainError("PASSWORD_SETUP_USER_NOT_FOUND", "No se encontró un usuario activo.", 404);
    }

    await connection.execute(
      `
        UPDATE password_setup_tokens
        SET revoked_at = ?
        WHERE user_id = ?
          AND used_at IS NULL
          AND revoked_at IS NULL
      `,
      [new Date(), userId]
    );

    const tokenId = randomUUID();
    const rawToken = generateOpaqueToken(32);
    const tokenHash = hashOpaqueToken(rawToken);
    const expiresAt = new Date(Date.now() + INITIAL_PASSWORD_SETUP_SECONDS * 1000);

    await connection.execute(
      `
        INSERT INTO password_setup_tokens (
          token_id,
          user_id,
          token_hash,
          purpose,
          expires_at
        ) VALUES (?, ?, ?, 'INITIAL_SETUP', ?)
      `,
      [tokenId, userId, tokenHash, expiresAt]
    );

    await connection.commit();

    return {
      token: rawToken,
      expiresAt: expiresAt.toISOString()
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function requestPasswordReset({ email, sendEmail }) {
  await ensureAuthSessionSchema();

  const connection = await getDbPool().getConnection();
  let emailPayload = null;

  try {
    await connection.beginTransaction();

    const user = await getUserByEmail(connection, email, { forUpdate: true });

    if (user?.isActive) {
      const now = new Date();
      const tokenId = randomUUID();
      const rawToken = generateOpaqueToken(32);
      const tokenHash = hashOpaqueToken(rawToken);
      const expiresAt = new Date(Date.now() + PASSWORD_RESET_SECONDS * 1000);

      await connection.execute(
        `
          UPDATE password_reset_tokens
          SET revoked_at = ?
          WHERE user_id = ?
            AND used_at IS NULL
            AND revoked_at IS NULL
        `,
        [now, user.userId]
      );

      await connection.execute(
        `
          INSERT INTO password_reset_tokens (
            token_id,
            user_id,
            token_hash,
            expires_at
          ) VALUES (?, ?, ?, ?)
        `,
        [tokenId, user.userId, tokenHash, expiresAt]
      );

      emailPayload = {
        email: user.email,
        fullName: user.fullName,
        resetToken: rawToken,
        expiresAt
      };
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  if (emailPayload) {
    try {
      await sendEmail(emailPayload);
    } catch (error) {
      if (!appConfig.isProduction) {
        throw error;
      }

      logPasswordResetDeliveryFailure(error, emailPayload.email);
    }
  }

  return {
    accepted: true
  };
}

export async function setupPasswordAndCreateSession({
  token,
  passwordHash,
  rememberMe = false,
  sessionContext = null
}) {
  await ensureAuthSessionSchema();

  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();

    const tokenHash = hashOpaqueToken(token);
    const [tokenRows] = await connection.execute(
      `
        SELECT
          token_id AS tokenId,
          user_id AS userId,
          expires_at AS expiresAt,
          used_at AS usedAt,
          revoked_at AS revokedAt
        FROM password_setup_tokens
        WHERE token_hash = ?
        LIMIT 1
        FOR UPDATE
      `,
      [tokenHash]
    );

    const setupToken = tokenRows[0] ?? null;

    if (!setupToken) {
      throw createDomainError(
        "PASSWORD_SETUP_TOKEN_INVALID",
        "El enlace de activación no es válido o ya no está disponible.",
        400
      );
    }

    if (setupToken.usedAt || setupToken.revokedAt) {
      throw createDomainError(
        "PASSWORD_SETUP_TOKEN_USED",
        "El enlace de activación ya se ha utilizado o ha sido reemplazado.",
        409
      );
    }

    if (new Date(setupToken.expiresAt).getTime() <= Date.now()) {
      throw createDomainError(
        "PASSWORD_SETUP_TOKEN_EXPIRED",
        "El enlace de activación ha caducado. Solicita uno nuevo a administración.",
        410
      );
    }

    const user = await getUserById(connection, setupToken.userId);

    if (!user || !user.isActive) {
      throw createDomainError(
        "PASSWORD_SETUP_USER_NOT_FOUND",
        "La cuenta asociada ya no está disponible.",
        404
      );
    }

    const now = new Date();

    await connection.execute(
      `
        UPDATE users
        SET password_hash = ?, password_set_at = ?
        WHERE user_id = ?
      `,
      [passwordHash, now, user.userId]
    );

    await connection.execute(
      `
        UPDATE user_sessions
        SET revoked_at = ?
        WHERE user_id = ?
          AND revoked_at IS NULL
      `,
      [now, user.userId]
    );

    await connection.execute(
      `
        UPDATE password_setup_tokens
        SET used_at = ?
        WHERE token_id = ?
      `,
      [now, setupToken.tokenId]
    );

    const createdSession = await createSessionForUserConnection(
      connection,
      user.userId,
      rememberMe,
      sessionContext
    );
    const roleCodes = await getRoleCodesForUser(connection, user.userId);

    await connection.commit();

    return {
      sessionToken: createdSession.rawToken,
      maxAgeSeconds: createdSession.maxAgeSeconds,
      session: mapSessionPayload(
        {
          ...user,
          passwordSetAt: now.toISOString()
        },
        roleCodes,
        createdSession.session
      )
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function resetPasswordAndCreateSession({
  token,
  passwordHash,
  rememberMe = false,
  sessionContext = null
}) {
  await ensureAuthSessionSchema();

  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();

    const tokenHash = hashOpaqueToken(token);
    const [tokenRows] = await connection.execute(
      `
        SELECT
          token_id AS tokenId,
          user_id AS userId,
          expires_at AS expiresAt,
          used_at AS usedAt,
          revoked_at AS revokedAt
        FROM password_reset_tokens
        WHERE token_hash = ?
        LIMIT 1
        FOR UPDATE
      `,
      [tokenHash]
    );

    const resetToken = tokenRows[0] ?? null;

    if (!resetToken) {
      throw createDomainError(
        "PASSWORD_RESET_TOKEN_INVALID",
        "El enlace de recuperación no es válido o ya no está disponible.",
        400
      );
    }

    if (resetToken.usedAt || resetToken.revokedAt) {
      throw createDomainError(
        "PASSWORD_RESET_TOKEN_USED",
        "El enlace de recuperación ya se ha utilizado o ha sido reemplazado.",
        409
      );
    }

    if (new Date(resetToken.expiresAt).getTime() <= Date.now()) {
      await connection.execute(
        `
          UPDATE password_reset_tokens
          SET revoked_at = ?
          WHERE token_id = ?
        `,
        [new Date(), resetToken.tokenId]
      );

      throw createDomainError(
        "PASSWORD_RESET_TOKEN_EXPIRED",
        "El enlace de recuperación ha caducado. Solicita uno nuevo desde la pantalla de acceso.",
        410
      );
    }

    const user = await getUserById(connection, resetToken.userId);

    if (!user || !user.isActive) {
      throw createDomainError(
        "PASSWORD_RESET_USER_NOT_FOUND",
        "La cuenta asociada ya no está disponible.",
        404
      );
    }

    const now = new Date();

    await connection.execute(
      `
        UPDATE users
        SET
          password_hash = ?,
          password_set_at = ?,
          email_verified_at = COALESCE(email_verified_at, ?)
        WHERE user_id = ?
      `,
      [passwordHash, now, now, user.userId]
    );

    await connection.execute(
      `
        UPDATE user_sessions
        SET revoked_at = ?
        WHERE user_id = ?
          AND revoked_at IS NULL
      `,
      [now, user.userId]
    );

    await connection.execute(
      `
        UPDATE password_reset_tokens
        SET used_at = ?
        WHERE token_id = ?
      `,
      [now, resetToken.tokenId]
    );

    await connection.execute(
      `
        UPDATE password_reset_tokens
        SET revoked_at = ?
        WHERE user_id = ?
          AND token_id <> ?
          AND used_at IS NULL
          AND revoked_at IS NULL
      `,
      [now, user.userId, resetToken.tokenId]
    );

    await connection.execute(
      `
        UPDATE password_setup_tokens
        SET revoked_at = ?
        WHERE user_id = ?
          AND used_at IS NULL
          AND revoked_at IS NULL
      `,
      [now, user.userId]
    );

    const createdSession = await createSessionForUserConnection(
      connection,
      user.userId,
      rememberMe,
      sessionContext
    );
    const roleCodes = await getRoleCodesForUser(connection, user.userId);

    await connection.commit();

    return {
      sessionToken: createdSession.rawToken,
      maxAgeSeconds: createdSession.maxAgeSeconds,
      session: mapSessionPayload(
        {
          ...user,
          passwordSetAt: now.toISOString(),
          emailVerifiedAt: user.emailVerifiedAt ?? now.toISOString()
        },
        roleCodes,
        createdSession.session
      )
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function loginWithPasswordAndRemember({
  email,
  password,
  rememberMe,
  verifyPassword,
  sessionContext = null
}) {
  await ensureAuthSessionSchema();

  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();

    const user = await getUserByEmail(connection, email, { forUpdate: true });

    if (!user || !user.isActive) {
      throw createDomainError(
        "AUTH_INVALID_CREDENTIALS",
        "El correo o la contraseña no son correctos.",
        401
      );
    }

    if (!user.passwordHash) {
      throw createDomainError("AUTH_INVALID_CREDENTIALS", "El correo o la contraseña no son correctos.", 401);
    }

    if (!(await verifyPassword(password, user.passwordHash))) {
      throw createDomainError(
        "AUTH_INVALID_CREDENTIALS",
        "El correo o la contraseña no son correctos.",
        401
      );
    }

    const createdSession = await createSessionForUserConnection(
      connection,
      user.userId,
      rememberMe,
      sessionContext
    );
    const roleCodes = await getRoleCodesForUser(connection, user.userId);

    await connection.commit();

    return {
      sessionToken: createdSession.rawToken,
      maxAgeSeconds: createdSession.maxAgeSeconds,
      session: mapSessionPayload(user, roleCodes, createdSession.session)
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getSessionFromToken(rawToken, { sessionContext = null, includeMedia = false } = {}) {
  if (!rawToken) {
    return null;
  }

  await ensureAuthSessionSchema();
  const tokenHash = hashOpaqueToken(rawToken);
  const connection = await getDbPool().getConnection();
  const clientContext = sanitizeSessionContext(sessionContext);

  try {
    const [rows] = await connection.execute(
      `
        SELECT
          s.session_id AS sessionId,
          s.user_id AS userId,
          s.remember_me AS rememberMe,
          s.expires_at AS expiresAt,
          s.revoked_at AS revokedAt,
          u.full_name AS fullName,
          u.email,
          u.section_code AS section,
          u.birth_date AS birthDate,
          u.profile_photo_data_url AS profilePhotoDataUrl,
          u.profile_banner_data_url AS profileBannerDataUrl,
          u.profile_status_text AS profileStatusText,
          u.operational_status_code AS operationalStatusCode,
          u.coin_balance AS coinBalance,
          u.notifications_email_enabled AS notificationsEmailEnabled,
          u.notifications_event_updates_enabled AS notificationsEventUpdatesEnabled,
          u.notifications_merch_updates_enabled AS notificationsMerchUpdatesEnabled,
          u.is_active AS isActive,
          u.password_set_at AS passwordSetAt,
          u.created_at AS joinedAt
        FROM user_sessions s
        INNER JOIN users u ON u.user_id = s.user_id
        WHERE s.session_token_hash = ?
        LIMIT 1
      `,
      [tokenHash]
    );

    const sessionRow = rows[0] ?? null;

    if (!sessionRow) {
      return null;
    }

    if (sessionRow.revokedAt || new Date(sessionRow.expiresAt).getTime() <= Date.now() || !sessionRow.isActive) {
      return null;
    }

    const lastSeenAt = new Date();

    await connection.execute(
      `
        UPDATE user_sessions
        SET
          last_seen_at = ?,
          user_agent = COALESCE(?, user_agent),
          ip_address = COALESCE(?, ip_address)
        WHERE session_id = ?
      `,
      [lastSeenAt, clientContext.userAgent, clientContext.ipAddress, sessionRow.sessionId]
    );

    await touchUserLastActiveAt(connection, sessionRow.userId, lastSeenAt);

    const sessionUser = {
      userId: sessionRow.userId,
      fullName: sessionRow.fullName,
      email: sessionRow.email,
      section: sessionRow.section,
      birthDate: sessionRow.birthDate,
      profilePhotoDataUrl: sessionRow.profilePhotoDataUrl,
      profileBannerDataUrl: sessionRow.profileBannerDataUrl,
      profileStatusText: sessionRow.profileStatusText,
      operationalStatusCode: sessionRow.operationalStatusCode,
      coinBalance: sessionRow.coinBalance,
      notificationsEmailEnabled: sessionRow.notificationsEmailEnabled,
      notificationsEventUpdatesEnabled: sessionRow.notificationsEventUpdatesEnabled,
      notificationsMerchUpdatesEnabled: sessionRow.notificationsMerchUpdatesEnabled,
      isActive: sessionRow.isActive,
      passwordSetAt: sessionRow.passwordSetAt,
      joinedAt: sessionRow.joinedAt
    };
    const materializedUser = includeMedia
      ? await materializeLegacyUserMediaReferences(connection, sessionUser)
      : sessionUser;
    const roleCodes = await getRoleCodesForUser(connection, sessionRow.userId);

    return mapSessionPayload(
      materializedUser,
      roleCodes,
      {
        sessionId: sessionRow.sessionId,
        rememberMe: Boolean(sessionRow.rememberMe),
        expiresAt: new Date(sessionRow.expiresAt).toISOString()
      },
      {
        includeMedia
      }
    );
  } finally {
    connection.release();
  }
}

export async function getOwnProfileMediaForUser({ userId }) {
  await ensureAuthSessionSchema();
  const connection = await getDbPool().getConnection();

  try {
    const user = await getUserById(connection, userId, {
      materializeLegacyMedia: true
    });

    if (!user || !user.isActive) {
      throw createDomainError("AUTH_USER_NOT_FOUND", "La cuenta ya no está disponible.", 404);
    }

    return await mapProfileMediaPayload(user);
  } finally {
    connection.release();
  }
}

export async function revokeSessionByToken(rawToken) {
  if (!rawToken) {
    return;
  }

  await ensureAuthSessionSchema();
  await getDbPool().execute(
    `
      UPDATE user_sessions
      SET revoked_at = ?
      WHERE session_token_hash = ?
        AND revoked_at IS NULL
    `,
    [new Date(), hashOpaqueToken(rawToken)]
  );
}

export async function updateOwnNotificationPreferencesForUser({
  userId,
  notificationsEmailEnabled,
  notificationsEventUpdatesEnabled,
  notificationsMerchUpdatesEnabled
}) {
  await ensureAuthSessionSchema();

  await getDbPool().execute(
    `
      UPDATE users
      SET
        notifications_email_enabled = ?,
        notifications_event_updates_enabled = ?,
        notifications_merch_updates_enabled = ?
      WHERE user_id = ?
        AND is_active = TRUE
      LIMIT 1
    `,
    [
      Boolean(notificationsEmailEnabled),
      Boolean(notificationsEventUpdatesEnabled),
      Boolean(notificationsMerchUpdatesEnabled),
      userId
    ]
  );
}

export async function changePasswordForAuthenticatedUser({
  userId,
  currentPassword,
  nextPasswordHash,
  currentSessionId,
  revokeOtherSessions = true,
  verifyPassword
}) {
  await ensureAuthSessionSchema();

  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();

    const user = await getUserById(connection, userId);

    if (!user || !user.isActive) {
      throw createDomainError("AUTH_USER_NOT_FOUND", "La cuenta ya no está disponible.", 404);
    }

    if (!user.passwordHash) {
      throw createDomainError(
        "AUTH_PASSWORD_NOT_AVAILABLE",
        "Esta cuenta aún no tiene una contraseña utilizable.",
        409
      );
    }

    const isValidPassword = await verifyPassword(currentPassword, user.passwordHash);

    if (!isValidPassword) {
      throw createDomainError(
        "AUTH_PASSWORD_CURRENT_INVALID",
        "La contraseña actual no es correcta.",
        401
      );
    }

    const now = new Date();

    await connection.execute(
      `
        UPDATE users
        SET
          password_hash = ?,
          password_set_at = ?
        WHERE user_id = ?
      `,
      [nextPasswordHash, now, userId]
    );

    await connection.execute(
      `
        UPDATE password_reset_tokens
        SET revoked_at = ?
        WHERE user_id = ?
          AND used_at IS NULL
          AND revoked_at IS NULL
      `,
      [now, userId]
    );

    await connection.execute(
      `
        UPDATE password_setup_tokens
        SET revoked_at = ?
        WHERE user_id = ?
          AND used_at IS NULL
          AND revoked_at IS NULL
      `,
      [now, userId]
    );

    let revokedSessionCount = 0;

    if (revokeOtherSessions) {
      const [result] = await connection.execute(
        `
          UPDATE user_sessions
          SET revoked_at = ?
          WHERE user_id = ?
            AND session_id <> ?
            AND revoked_at IS NULL
        `,
        [now, userId, currentSessionId]
      );

      revokedSessionCount = Number(result?.affectedRows ?? 0);
    }

    await connection.commit();

    return {
      changedAt: now.toISOString(),
      revokedSessionCount
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function listActiveSessionsForUser({ userId, currentSessionId }) {
  await ensureAuthSessionSchema();

  const [rows] = await getDbPool().execute(
    `
      SELECT
        session_id AS sessionId,
        remember_me AS rememberMe,
        user_agent AS userAgent,
        ip_address AS ipAddress,
        expires_at AS expiresAt,
        last_seen_at AS lastSeenAt,
        created_at AS createdAt
      FROM user_sessions
      WHERE user_id = ?
        AND revoked_at IS NULL
        AND expires_at > NOW()
      ORDER BY CASE WHEN session_id = ? THEN 0 ELSE 1 END ASC, last_seen_at DESC, created_at DESC
    `,
    [userId, currentSessionId]
  );

  return rows.map((row) => ({
    sessionId: row.sessionId,
    isCurrent: row.sessionId === currentSessionId,
    rememberMe: Boolean(row.rememberMe),
    userAgent: row.userAgent ?? null,
    ipAddress: row.ipAddress ?? null,
    expiresAt: row.expiresAt ? new Date(row.expiresAt).toISOString() : null,
    lastSeenAt: row.lastSeenAt ? new Date(row.lastSeenAt).toISOString() : null,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null
  }));
}

export async function revokeSessionForUser({ userId, sessionId, currentSessionId }) {
  await ensureAuthSessionSchema();

  if (sessionId === currentSessionId) {
    throw createDomainError(
      "AUTH_SESSION_CURRENT_FORBIDDEN",
      "Usa cerrar sesión para salir del dispositivo actual.",
      409
    );
  }

  const [result] = await getDbPool().execute(
    `
      UPDATE user_sessions
      SET revoked_at = ?
      WHERE user_id = ?
        AND session_id = ?
        AND revoked_at IS NULL
    `,
    [new Date(), userId, sessionId]
  );

  if (!Number(result?.affectedRows ?? 0)) {
    throw createDomainError("AUTH_SESSION_NOT_FOUND", "La sesión indicada ya no está disponible.", 404);
  }

  return {
    revokedSessionId: sessionId
  };
}

export async function revokeOtherSessionsForUser({ userId, currentSessionId }) {
  await ensureAuthSessionSchema();

  const [result] = await getDbPool().execute(
    `
      UPDATE user_sessions
      SET revoked_at = ?
      WHERE user_id = ?
        AND session_id <> ?
        AND revoked_at IS NULL
    `,
    [new Date(), userId, currentSessionId]
  );

  return {
    revokedSessionCount: Number(result?.affectedRows ?? 0)
  };
}

// Admin directory operations intentionally live in this repository because they
// are another projection of the same auth/session aggregate, not a separate domain.
export async function listUsersForAdmin({ limit = 100 } = {}) {
  await ensureAuthSessionSchema();

  const normalizedLimit = Math.min(Math.max(Number(limit) || 100, 1), 250);
  const [rows] = await getDbPool().execute(
    `
      SELECT
        u.user_id AS userId,
        u.full_name AS fullName,
        u.email,
        u.section_code AS section,
        u.profile_photo_data_url AS profilePhotoDataUrl,
        u.profile_status_text AS profileStatusText,
        u.operational_status_code AS operationalStatusCode,
        u.is_active AS isActive,
        u.created_at AS createdAt,
        u.updated_at AS updatedAt,
        u.last_active_at AS lastActiveAt,
        active_sessions.activeSessionCount,
        active_sessions.activeSessionLastSeenAt
      FROM users u
      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*) AS activeSessionCount,
          MAX(last_seen_at) AS activeSessionLastSeenAt
        FROM user_sessions
        WHERE revoked_at IS NULL
          AND expires_at > CURRENT_TIMESTAMP
        GROUP BY user_id
      ) active_sessions
        ON active_sessions.user_id = u.user_id
      WHERE u.deleted_at IS NULL
      ORDER BY u.full_name ASC
      LIMIT ?
    `,
    [normalizedLimit]
  );
  const userIds = rows.map((row) => row.userId).filter(Boolean);
  const roleCodesByUserId = new Map();

  if (userIds.length) {
    const rolePlaceholders = userIds.map(() => "?").join(", ");
    const [roleRows] = await getDbPool().execute(
      `
        SELECT
          ur.user_id AS userId,
          GROUP_CONCAT(r.code ORDER BY r.code ASC SEPARATOR ',') AS roleCodesCsv
        FROM user_roles ur
        INNER JOIN roles r
          ON r.role_id = ur.role_id
        WHERE ur.user_id IN (${rolePlaceholders})
        GROUP BY ur.user_id
      `,
      userIds
    );

    for (const row of roleRows) {
      roleCodesByUserId.set(row.userId, String(row.roleCodesCsv ?? ""));
    }
  }

  return Promise.all(rows.map(async (row) => {
    const presence = resolveUserPresenceState({
      activeSessionCount: row.isActive ? row.activeSessionCount : 0,
      activeSessionLastSeenAt: row.isActive ? row.activeSessionLastSeenAt : null
    });
    const profilePhotoDataUrl = await resolveReadableProfileMediaReference(
      row.profilePhotoDataUrl,
      row.updatedAt
    );

    return {
      userId: row.userId,
      fullName: row.fullName,
      email: row.email,
      section: row.section,
      profilePhotoDataUrl,
      profileStatusText: row.profileStatusText ?? null,
      operationalStatusCode: normalizeOperationalStatusCode(
        row.operationalStatusCode,
        row.isActive ? "ACTIVE" : "INACTIVE"
      ),
      isActive: Boolean(row.isActive),
      roleCodes: String(roleCodesByUserId.get(row.userId) ?? "")
        .split(",")
        .map((roleCode) => roleCode.trim())
        .filter(Boolean),
      createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
      lastActiveAt: row.lastActiveAt ? new Date(row.lastActiveAt).toISOString() : null,
      presenceStatus: presence.presenceStatus,
      isOnline: presence.isOnline,
      activeSessionCount: presence.activeSessionCount,
      activeSessionLastSeenAt: presence.activeSessionLastSeenAt
    };
  }));
}

export async function updateUserOperationalStatusForAdmin({ userId, operationalStatusCode }) {
  await ensureAuthSessionSchema();

  const normalizedOperationalStatusCode = normalizeOperationalStatusCode(operationalStatusCode);
  const [result] = await getDbPool().execute(
    `
      UPDATE users
      SET operational_status_code = ?
      WHERE user_id = ?
        AND deleted_at IS NULL
      LIMIT 1
    `,
    [normalizedOperationalStatusCode, userId]
  );

  if (!Number(result?.affectedRows ?? 0)) {
    throw createDomainError("AUTH_USER_NOT_FOUND", "No se encontro el usuario indicado.", 404);
  }

  return {
    userId,
    operationalStatusCode: normalizedOperationalStatusCode
  };
}

export async function updateUserSectionForAdmin({ userId, section }) {
  await ensureAuthSessionSchema();

  const normalizedSection = normalizeSectionCode(section);

  if (!normalizedSection) {
    throw createDomainError(
      "AUTH_USER_SECTION_INVALID",
      "Selecciona una seccion valida para el usuario.",
      400
    );
  }

  const [result] = await getDbPool().execute(
    `
      UPDATE users
      SET section_code = ?
      WHERE user_id = ?
        AND deleted_at IS NULL
      LIMIT 1
    `,
    [normalizedSection, userId]
  );

  if (!Number(result?.affectedRows ?? 0)) {
    throw createDomainError("AUTH_USER_NOT_FOUND", "No se encontro el usuario indicado.", 404);
  }

  return {
    userId,
    section: normalizedSection
  };
}

export async function updateUserRolesForAdmin({ userId, roleCodes, currentAdminUserId = null }) {
  await ensureAuthSessionSchema();

  const normalizedRoleCodes = normalizeManagedRoleCodes(roleCodes);

  if (!normalizedRoleCodes.length) {
    throw createDomainError(
      "AUTH_ADMIN_USER_ROLES_REQUIRED",
      "Selecciona al menos un rol para la cuenta.",
      400
    );
  }

  if (!normalizedRoleCodes.includes("SCOUTER")) {
    normalizedRoleCodes.unshift("SCOUTER");
  }

  const invalidRoleCodes = normalizedRoleCodes.filter((roleCode) => !MANAGED_ROLE_CODES.has(roleCode));

  if (invalidRoleCodes.length) {
    throw createDomainError(
      "AUTH_ADMIN_USER_ROLES_INVALID",
      "Se han recibido roles no validos para la cuenta.",
      400
    );
  }

  if (userId === currentAdminUserId && !normalizedRoleCodes.includes("ADMIN")) {
    throw createDomainError(
      "AUTH_ADMIN_SELF_ROLE_CHANGE_FORBIDDEN",
      "No puedes quitarte el rol Admin desde este panel.",
      409
    );
  }

  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();

    const [userRows] = await connection.execute(
      `
        SELECT user_id AS userId, deleted_at AS deletedAt
        FROM users
        WHERE user_id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [userId]
    );

    const user = userRows[0] ?? null;

    if (!user || user.deletedAt) {
      throw createDomainError("AUTH_USER_NOT_FOUND", "No se encontro el usuario indicado.", 404);
    }

    const roleRows = await getRoleRowsByCode(connection, normalizedRoleCodes);

    if (roleRows.length !== normalizedRoleCodes.length) {
      throw createDomainError(
        "AUTH_ADMIN_USER_ROLES_INVALID",
        "No se pudieron resolver todos los roles solicitados.",
        400
      );
    }

    const roleIds = roleRows.map((roleRow) => roleRow.roleId);
    const deletePlaceholders = roleIds.map(() => "?").join(", ");

    await connection.execute(
      `
        DELETE FROM user_roles
        WHERE user_id = ?
          AND role_id NOT IN (${deletePlaceholders})
      `,
      [userId, ...roleIds]
    );

    await assignRolesToUser(connection, userId, roleRows);
    const persistedRoleCodes = await listRoleCodesForUser(connection, userId);

    await connection.commit();

    return {
      userId,
      roleCodes: persistedRoleCodes
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteUserForAdmin({ userId, currentAdminUserId }) {
  await ensureAuthSessionSchema();

  if (userId === currentAdminUserId) {
    throw createDomainError(
      "AUTH_ADMIN_SELF_DELETE_FORBIDDEN",
      "No puedes eliminar tu propia cuenta desde este panel.",
      409
    );
  }

  const connection = await getDbPool().getConnection();
  const removedImageReferences = [];
  let deletedAt = null;
  let deletedUserNotificationPayload = null;

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `
        SELECT
          user_id AS userId,
          full_name AS fullName,
          email,
          deleted_at AS deletedAt,
          profile_photo_data_url AS profilePhotoDataUrl,
          profile_banner_data_url AS profileBannerDataUrl
        FROM users
        WHERE user_id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [userId]
    );

    const user = rows[0] ?? null;

    if (!user || user.deletedAt) {
      throw createDomainError("AUTH_USER_NOT_FOUND", "No se encontro el usuario indicado.", 404);
    }

    deletedAt = new Date();

    await connection.execute(
      `
        UPDATE users
        SET
          is_active = FALSE,
          operational_status_code = 'INACTIVE',
          profile_photo_data_url = NULL,
          profile_banner_data_url = NULL,
          deleted_at = ?,
          deletion_reason = ?
        WHERE user_id = ?
        LIMIT 1
      `,
      [deletedAt, ADMIN_USER_DELETION_REASON, userId]
    );

    await connection.execute(
      `
        UPDATE user_sessions
        SET revoked_at = ?
        WHERE user_id = ?
          AND revoked_at IS NULL
      `,
      [deletedAt, userId]
    );

    await connection.execute(
      `
        UPDATE password_reset_tokens
        SET revoked_at = ?
        WHERE user_id = ?
          AND used_at IS NULL
          AND revoked_at IS NULL
      `,
      [deletedAt, userId]
    );

    await connection.execute(
      `
        UPDATE password_setup_tokens
        SET revoked_at = ?
        WHERE user_id = ?
          AND used_at IS NULL
          AND revoked_at IS NULL
      `,
      [deletedAt, userId]
    );

    await connection.commit();

    deletedUserNotificationPayload = {
      userId,
      fullName: user.fullName,
      email: user.email,
      actorUserId: currentAdminUserId
    };

    if (isManagedImageReference(user.profilePhotoDataUrl)) {
      removedImageReferences.push(user.profilePhotoDataUrl);
    }

    if (isManagedImageReference(user.profileBannerDataUrl)) {
      removedImageReferences.push(user.profileBannerDataUrl);
    }
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  await cleanupManagedMediaFiles(removedImageReferences);
  await notifyAdminUserDeleted(deletedUserNotificationPayload);

  return {
    userId,
    deletedAt: deletedAt?.toISOString() ?? null
  };
}

export async function bootstrapAdminUser({ fullName, email, section, passwordHash }) {
  await ensureAuthSessionSchema();
  const normalizedEmail = normalizeEmailAddress(email);
  const normalizedFullName = normalizePersonName(fullName);
  const normalizedSection = normalizeSectionCode(section) || "kraal";

  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();

    const [existingRows] = await connection.execute(
      `
        SELECT user_id AS userId
        FROM users
        WHERE email = ?
        LIMIT 1
        FOR UPDATE
      `,
      [normalizedEmail]
    );

    let userId = existingRows[0]?.userId ?? null;
    const now = new Date();

    if (!userId) {
      userId = randomUUID();
      await insertUserRecord(connection, {
        userId,
        fullName,
        email,
        sectionCode: section,
        isActive: true,
        passwordHash,
        passwordSetAt: now
      });
    } else {
      await connection.execute(
        `
          UPDATE users
          SET
            full_name = ?,
            section_code = ?,
            is_active = TRUE,
            operational_status_code = 'ACTIVE',
            password_hash = ?,
            password_set_at = ?,
            deleted_at = NULL,
            deletion_reason = NULL
          WHERE user_id = ?
        `,
        [normalizedFullName, normalizedSection, passwordHash, now, userId]
      );
    }

    const roleRows = await getRoleRowsByCode(connection, ["SCOUTER", "ADMIN"]);

    await assignRolesToUser(connection, userId, roleRows);

    await connection.commit();

    return {
      userId,
      email: normalizedEmail,
      fullName: normalizedFullName,
      section: normalizedSection,
      roleCodes: ["SCOUTER", "ADMIN"]
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Profile updates keep media replacement and cleanup transactional from the
// caller point of view even when the underlying storage lives outside MySQL.
export async function updateOwnProfileForUser({
  userId,
  profilePhotoDataUrl = undefined,
  profileBannerDataUrl = undefined,
  profileStatusText = undefined
}) {
  await ensureAuthSessionSchema();
  const connection = await getDbPool().getConnection();
  const createdImageReferences = [];

  try {
    await connection.beginTransaction();

    const user = await getUserById(connection, userId, {
      forUpdate: true,
      materializeLegacyMedia: false
    });

    if (!user || !user.isActive) {
      throw createDomainError("AUTH_USER_NOT_FOUND", "La cuenta ya no está disponible.", 404);
    }

    const hasProfilePhotoUpdate = profilePhotoDataUrl !== undefined;
    const hasProfileBannerUpdate = profileBannerDataUrl !== undefined;
    const hasProfileStatusUpdate = profileStatusText !== undefined;

    if (!hasProfilePhotoUpdate && !hasProfileBannerUpdate && !hasProfileStatusUpdate) {
      await connection.rollback();
      return;
    }

    const nextProfilePhotoDataUrl = hasProfilePhotoUpdate
      ? await resolveNextManagedUserImageReference({
          value: profilePhotoDataUrl,
          category: PROFILE_PHOTO_MEDIA_CATEGORY,
          fileNameBase: userId,
          createdImageReferences
        })
      : user.profilePhotoDataUrl ?? null;
    const nextProfileBannerDataUrl = hasProfileBannerUpdate
      ? await resolveNextManagedUserImageReference({
          value: profileBannerDataUrl,
          category: PROFILE_BANNER_MEDIA_CATEGORY,
          fileNameBase: userId,
          createdImageReferences
        })
      : user.profileBannerDataUrl ?? null;
    const nextProfileStatusText = hasProfileStatusUpdate
      ? profileStatusText
        ? String(profileStatusText).trim()
        : null
      : user.profileStatusText ?? null;

    await connection.execute(
      `
        UPDATE users
        SET
          profile_photo_data_url = ?,
          profile_banner_data_url = ?,
          profile_status_text = ?,
          updated_at = UTC_TIMESTAMP(3)
        WHERE user_id = ?
          AND is_active = TRUE
        LIMIT 1
      `,
      [
        nextProfilePhotoDataUrl,
        nextProfileBannerDataUrl,
        nextProfileStatusText,
        userId
      ]
    );

    // Keep replaced media files available for stale tabs and installed PWAs
    // that may still render the previous URL before their API cache refreshes.
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    await cleanupManagedMediaFiles(createdImageReferences);
    throw error;
  } finally {
    connection.release();
  }
}

export async function materializeLegacyUserMediaBatch({ batchSize = 50 } = {}) {
  await ensureAuthSessionSchema();
  const normalizedBatchSize = Math.min(Math.max(Number(batchSize) || 50, 1), 250);
  const connection = await getDbPool().getConnection();
  let scannedUserCount = 0;
  let materializedUserCount = 0;

  try {
    while (true) {
      const [rows] = await connection.execute(
        `
          SELECT
            user_id AS userId,
            profile_photo_data_url AS profilePhotoDataUrl,
            profile_banner_data_url AS profileBannerDataUrl
          FROM users
          WHERE (
            profile_photo_data_url LIKE 'data:image/%'
            OR profile_banner_data_url LIKE 'data:image/%'
          )
          ORDER BY updated_at ASC, user_id ASC
          LIMIT ?
        `,
        [normalizedBatchSize]
      );

      if (!rows.length) {
        break;
      }

      for (const row of rows) {
        scannedUserCount += 1;

        const materializedUser = await materializeLegacyUserMediaReferences(connection, row);

        if (
          materializedUser.profilePhotoDataUrl !== row.profilePhotoDataUrl ||
          materializedUser.profileBannerDataUrl !== row.profileBannerDataUrl
        ) {
          materializedUserCount += 1;
        }
      }

      if (rows.length < normalizedBatchSize) {
        break;
      }
    }

    return {
      scannedUserCount,
      materializedUserCount
    };
  } finally {
    connection.release();
  }
}
