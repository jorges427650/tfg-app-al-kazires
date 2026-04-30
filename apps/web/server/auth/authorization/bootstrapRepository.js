/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/authorization/bootstrapRepository.js
 * Modulo principal: server/auth/authorization
 * Rol del fichero: Repositorio de persistencia y reglas de aplicacion del dominio autorizacion backend. Orquesta consultas, transacciones y normalizacion de datos.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/db/pool.js
 * - apps/web/server/db/runtimeSchemaValidation.js
 * - apps/web/server/auth/shared/identityNormalization.js
 *
 * Puntos de entrada / bloques principales:
 * - ensureAuthBootstrapSchema()
 * - findExistingUserByEmail()
 * - getRoleRowsByCode()
 * - insertUserRecord()
 * - updateUserRecord()
 * - assignRolesToUser()
 * - listRoleCodesForUser()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { getDbPool } from "../../db/pool.js";
import { ensureRuntimeDatabaseReady } from "../../db/runtimeSchemaValidation.js";
import {
  normalizeEmailAddress,
  normalizePersonName,
  normalizeSectionCode
} from "../shared/identityNormalization.js";

const VALID_OPERATIONAL_STATUS_CODES = new Set(["ACTIVE", "PAUSED", "INACTIVE"]);

function normalizeOperationalStatusCode(value, fallback = "ACTIVE") {
  const normalized = String(value ?? "")
    .trim()
    .toUpperCase();

  if (VALID_OPERATIONAL_STATUS_CODES.has(normalized)) {
    return normalized;
  }

  return fallback;
}

export async function ensureAuthBootstrapSchema() {
  await ensureRuntimeDatabaseReady();
}

export async function findExistingUserByEmail(email) {
  await ensureAuthBootstrapSchema();
  const normalizedEmail = normalizeEmailAddress(email);
  const [rows] = await getDbPool().execute(
    `
      SELECT user_id AS userId, email, is_active AS isActive
      FROM users
      WHERE email = ?
      LIMIT 1
    `,
    [normalizedEmail]
  );

  return rows[0] ?? null;
}

export async function getRoleRowsByCode(connection, roleCodes) {
  await ensureAuthBootstrapSchema();

  if (!roleCodes.length) {
    return [];
  }

  const placeholders = roleCodes.map(() => "?").join(", ");
  const [rows] = await connection.execute(
    `
      SELECT role_id AS roleId, role_id, code
      FROM roles
      WHERE code IN (${placeholders})
    `,
    roleCodes
  );

  return rows;
}

export async function insertUserRecord(
  connection,
  {
    userId,
    fullName,
    email,
    sectionCode,
    birthDate = null,
    profilePhotoDataUrl = null,
    profileStatusText = null,
    operationalStatusCode = null,
    isActive = true,
    passwordHash = null,
    passwordSetAt = null,
    emailVerifiedAt = null
  }
) {
  await ensureAuthBootstrapSchema();
  const normalizedEmail = normalizeEmailAddress(email);
  const normalizedFullName = normalizePersonName(fullName);
  const normalizedSectionCode = normalizeSectionCode(sectionCode) || "kraal";
  const normalizedOperationalStatusCode = normalizeOperationalStatusCode(
    operationalStatusCode,
    isActive ? "ACTIVE" : "INACTIVE"
  );

  await connection.execute(
    `
      INSERT INTO users (
        user_id,
        full_name,
        email,
        section_code,
        birth_date,
        profile_photo_data_url,
        profile_status_text,
        operational_status_code,
        notifications_email_enabled,
        notifications_event_updates_enabled,
        notifications_merch_updates_enabled,
        is_active,
        password_hash,
        password_set_at,
        email_verified_at,
        deleted_at,
        deletion_reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      userId,
      normalizedFullName,
      normalizedEmail,
      normalizedSectionCode,
      birthDate,
      profilePhotoDataUrl,
      profileStatusText ? String(profileStatusText).trim() : null,
      normalizedOperationalStatusCode,
      true,
      true,
      false,
      isActive,
      passwordHash,
      passwordSetAt,
      emailVerifiedAt,
      null,
      null
    ]
  );
}

export async function updateUserRecord(
  connection,
  {
    userId,
    fullName,
    sectionCode,
    birthDate = null,
    profilePhotoDataUrl = null,
    profileStatusText = null,
    operationalStatusCode = null,
    isActive = true,
    passwordHash = null,
    passwordSetAt = null,
    emailVerifiedAt = null
  }
) {
  await ensureAuthBootstrapSchema();
  const normalizedFullName = normalizePersonName(fullName);
  const normalizedSectionCode = normalizeSectionCode(sectionCode) || "kraal";
  const normalizedOperationalStatusCode = normalizeOperationalStatusCode(
    operationalStatusCode,
    isActive ? "ACTIVE" : "INACTIVE"
  );

  await connection.execute(
    `
      UPDATE users
      SET
        full_name = ?,
        section_code = ?,
        birth_date = ?,
        profile_photo_data_url = ?,
        profile_status_text = ?,
        operational_status_code = ?,
        is_active = ?,
        password_hash = ?,
        password_set_at = ?,
        email_verified_at = ?,
        deleted_at = NULL,
        deletion_reason = NULL
      WHERE user_id = ?
    `,
    [
      normalizedFullName,
      normalizedSectionCode,
      birthDate,
      profilePhotoDataUrl,
      profileStatusText ? String(profileStatusText).trim() : null,
      normalizedOperationalStatusCode,
      isActive,
      passwordHash,
      passwordSetAt,
      emailVerifiedAt,
      userId
    ]
  );
}

export async function assignRolesToUser(connection, userId, roleRows) {
  await ensureAuthBootstrapSchema();

  for (const role of roleRows) {
    await connection.execute(
      `
        INSERT INTO user_roles (user_id, role_id)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE role_id = VALUES(role_id)
      `,
      [userId, role.roleId]
    );
  }
}

export async function listRoleCodesForUser(connection, userId) {
  await ensureAuthBootstrapSchema();
  const [rows] = await connection.execute(
    `
      SELECT r.code
      FROM user_roles ur
      INNER JOIN roles r ON r.role_id = ur.role_id
      WHERE ur.user_id = ?
      ORDER BY r.code ASC
    `,
    [userId]
  );

  return rows.map((row) => row.code);
}
