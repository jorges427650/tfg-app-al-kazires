/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/signup/registrationRequestRepository.js
 * Modulo principal: server/auth/signup
 * Rol del fichero: Repositorio de persistencia y reglas de aplicacion del dominio alta backend. Orquesta consultas, transacciones y normalizacion de datos.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/db/pool.js
 * - apps/web/server/db/runtimeSchemaValidation.js
 * - apps/web/server/shared/domainError.js
 * - apps/web/server/auth/authorization/bootstrapRepository.js
 * - apps/web/server/auth/shared/identityNormalization.js
 *
 * Puntos de entrada / bloques principales:
 * - listRegistrationRequests()
 * - getRegistrationRequestSummary()
 * - approveRegistrationRequest()
 * - rejectRegistrationRequest()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { randomUUID } from "node:crypto";
import { getDbPool } from "../../db/pool.js";
import { ensureRuntimeDatabaseReady } from "../../db/runtimeSchemaValidation.js";
import { createDomainError } from "../../shared/domainError.js";
import { notifyAdminUserCreated } from "../../notifications/domainNotifications.js";
import {
  assignRolesToUser,
  getRoleRowsByCode,
  insertUserRecord
} from "../authorization/bootstrapRepository.js";
import { normalizeEmailAddress } from "../shared/identityNormalization.js";

let registrationRequestSchemaReadyPromise;

async function ensureRegistrationRequestSchema() {
  registrationRequestSchemaReadyPromise ??= ensureRuntimeDatabaseReady();
  await registrationRequestSchemaReadyPromise;
}

async function getPendingRegistrationRequestForUpdate(connection, requestId) {
  const [rows] = await connection.execute(
    `
      SELECT
        request_id,
        requested_full_name,
        requested_email,
        requested_section_code,
        request_notes,
        legal_accepted_at,
        status,
        created_at
      FROM registration_requests
      WHERE request_id = ? AND status = 'PENDING'
      FOR UPDATE
    `,
    [requestId]
  );

  return rows[0] ?? null;
}

export async function listRegistrationRequests({ status = "PENDING", limit = 25 } = {}) {
  await ensureRegistrationRequestSchema();

  const normalizedLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);

  const [rows] = await getDbPool().execute(
    `
      SELECT
        request_id AS requestId,
        requested_full_name AS fullName,
        requested_email AS email,
        requested_section_code AS section,
        request_notes AS notes,
        legal_accepted_at AS legalAcceptedAt,
        status,
        created_at AS createdAt,
        reviewed_at AS reviewedAt,
        review_reason AS reviewReason,
        reviewed_by AS reviewedBy,
        approved_user_id AS approvedUserId
      FROM registration_requests
      WHERE status = ?
      ORDER BY created_at ASC
      LIMIT ?
    `,
    [status, normalizedLimit]
  );

  return rows;
}

export async function getRegistrationRequestSummary({ status = "PENDING" } = {}) {
  await ensureRegistrationRequestSchema();

  const [[overviewRow]] = await getDbPool().execute(
    `
      SELECT
        COUNT(*) AS total,
        MIN(created_at) AS oldestCreatedAt
      FROM registration_requests
      WHERE status = ?
    `,
    [status]
  );

  const [sectionRows] = await getDbPool().execute(
    `
      SELECT
        requested_section_code AS section,
        COUNT(*) AS total
      FROM registration_requests
      WHERE status = ?
      GROUP BY requested_section_code
      ORDER BY total DESC, requested_section_code ASC
    `,
    [status]
  );

  return {
    total: Number(overviewRow?.total ?? 0),
    oldestCreatedAt: overviewRow?.oldestCreatedAt ?? null,
    bySection: sectionRows.map((row) => ({
      section: row.section,
      total: Number(row.total)
    }))
  };
}

export async function approveRegistrationRequest({ requestId, roleCodes, reviewerId = null }) {
  await ensureRegistrationRequestSchema();

  const assignedRoleCodes = Array.from(new Set(["SCOUTER", ...roleCodes]));
  const connection = await getDbPool().getConnection();
  let createdUserNotificationPayload = null;
  let result;

  try {
    await connection.beginTransaction();

    const pendingRequest = await getPendingRegistrationRequestForUpdate(connection, requestId);

    if (!pendingRequest) {
      throw createDomainError(
        "REGISTRATION_REQUEST_NOT_PENDING",
        "La solicitud no existe o ya no está pendiente de revisión.",
        409
      );
    }

    const [existingUsers] = await connection.execute(
      `
        SELECT user_id
        FROM users
        WHERE email = ?
        LIMIT 1
      `,
      [normalizeEmailAddress(pendingRequest.requested_email)]
    );

    if (existingUsers.length) {
      throw createDomainError(
        "REGISTRATION_REQUEST_EMAIL_TAKEN",
        "Ya existe un usuario activo para este correo.",
        409
      );
    }

    const roleRows = await getRoleRowsByCode(connection, assignedRoleCodes);

    if (roleRows.length !== assignedRoleCodes.length) {
      throw createDomainError(
        "REGISTRATION_REQUEST_ROLE_INVALID",
        "La aprobación contiene uno o varios roles no válidos.",
        400
      );
    }

    const userId = randomUUID();
    const reviewedAt = new Date();

    await insertUserRecord(connection, {
      userId,
      fullName: pendingRequest.requested_full_name,
      email: pendingRequest.requested_email,
      sectionCode: pendingRequest.requested_section_code,
      isActive: true
    });

    await assignRolesToUser(connection, userId, roleRows);

    await connection.execute(
      `
        UPDATE registration_requests
        SET
          status = 'APPROVED',
          reviewed_by = ?,
          review_reason = NULL,
          approved_user_id = ?,
          reviewed_at = ?
        WHERE request_id = ?
      `,
      [reviewerId, userId, reviewedAt, requestId]
    );

    await connection.commit();

    createdUserNotificationPayload = {
      userId,
      fullName: pendingRequest.requested_full_name,
      email: pendingRequest.requested_email,
      actorUserId: reviewerId
    };

    result = {
      requestId,
      status: "APPROVED",
      approvedUserId: userId,
      email: pendingRequest.requested_email,
      fullName: pendingRequest.requested_full_name,
      roleCodes: assignedRoleCodes,
      reviewedAt: reviewedAt.toISOString()
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  await notifyAdminUserCreated(createdUserNotificationPayload);
  return result;
}

export async function rejectRegistrationRequest({ requestId, reviewReason, reviewerId = null }) {
  await ensureRegistrationRequestSchema();

  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();

    const pendingRequest = await getPendingRegistrationRequestForUpdate(connection, requestId);

    if (!pendingRequest) {
      throw createDomainError(
        "REGISTRATION_REQUEST_NOT_PENDING",
        "La solicitud no existe o ya no está pendiente de revisión.",
        409
      );
    }

    const reviewedAt = new Date();

    await connection.execute(
      `
        UPDATE registration_requests
        SET
          status = 'REJECTED',
          reviewed_by = ?,
          review_reason = ?,
          approved_user_id = NULL,
          reviewed_at = ?
        WHERE request_id = ?
      `,
      [reviewerId, reviewReason, reviewedAt, requestId]
    );

    await connection.commit();

    return {
      requestId,
      status: "REJECTED",
      reviewReason,
      reviewedAt: reviewedAt.toISOString()
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
