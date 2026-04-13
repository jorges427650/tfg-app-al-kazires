/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/wallet/walletRepository.js
 * Modulo principal: server/wallet
 * Rol del fichero: Repositorio de persistencia y reglas de aplicacion del dominio proyecto. Orquesta consultas, transacciones y normalizacion de datos.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/db/pool.js
 * - apps/web/server/auth/shared/domainError.js
 * - apps/web/domain/events/eventCatalog.js
 * - apps/web/domain/organization/sectionCatalog.js
 *
 * Puntos de entrada / bloques principales:
 * - awardEventAttendanceCoins()
 * - revokeEventAttendanceCoins()
 * - getUserCoinBalance()
 * - getWalletSnapshotForUser()
 * - getProfileActivityForUser()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { randomUUID } from "node:crypto";
import { getDbPool } from "../db/pool.js";
import { createDomainError } from "../auth/shared/domainError.js";
import { getEventTypeLabel } from "../../domain/events/eventCatalog.js";
import { formatSectionLabel } from "../../domain/organization/sectionCatalog.js";

const COIN_REASON_EVENT_ATTENDANCE = "EVENT_ATTENDANCE";

function toIsoOrNull(value) {
  if (!value) {
    return null;
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate.toISOString();
}

function buildEventDescription(eventTitle) {
  return `Asistencia confirmada: ${eventTitle}`;
}

export async function awardEventAttendanceCoins(connection, { userId, attendanceId, eventRow }) {
  const awardedCoins = Number(eventRow?.coinReward ?? 0);

  if (!userId || !attendanceId || awardedCoins <= 0) {
    const currentCoinBalance = await getUserCoinBalance(connection, userId);
    return {
      awardedCoins: 0,
      currentCoinBalance
    };
  }

  const [userRows] = await connection.execute(
    `
      SELECT
        coin_balance AS coinBalance
      FROM users
      WHERE user_id = ?
        AND deleted_at IS NULL
      LIMIT 1
      FOR UPDATE
    `,
    [userId]
  );

  const userRow = userRows[0] ?? null;

  if (!userRow) {
    throw createDomainError("AUTH_USER_NOT_FOUND", "La cuenta ya no esta disponible.", 404);
  }

  await connection.execute(
    `
      INSERT INTO user_coin_ledger (
        entry_id,
        user_id,
        delta_coins,
        reason_code,
        event_id,
        attendance_id,
        description,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())
    `,
    [
      randomUUID(),
      userId,
      awardedCoins,
      COIN_REASON_EVENT_ATTENDANCE,
      eventRow.eventId,
      attendanceId,
      buildEventDescription(eventRow.title)
    ]
  );

  await connection.execute(
    `
      UPDATE users
      SET coin_balance = coin_balance + ?
      WHERE user_id = ?
      LIMIT 1
    `,
    [awardedCoins, userId]
  );

  return {
    awardedCoins,
    currentCoinBalance: Number(userRow.coinBalance ?? 0) + awardedCoins
  };
}

export async function revokeEventAttendanceCoins(connection, { userId, attendanceId }) {
  if (!userId || !attendanceId) {
    const currentCoinBalance = await getUserCoinBalance(connection, userId);
    return {
      revokedCoins: 0,
      currentCoinBalance
    };
  }

  const [userRows] = await connection.execute(
    `
      SELECT
        coin_balance AS coinBalance
      FROM users
      WHERE user_id = ?
        AND deleted_at IS NULL
      LIMIT 1
      FOR UPDATE
    `,
    [userId]
  );

  const userRow = userRows[0] ?? null;

  if (!userRow) {
    throw createDomainError("AUTH_USER_NOT_FOUND", "La cuenta ya no esta disponible.", 404);
  }

  const [ledgerRows] = await connection.execute(
    `
      SELECT
        entry_id AS entryId,
        delta_coins AS deltaCoins
      FROM user_coin_ledger
      WHERE user_id = ?
        AND attendance_id = ?
      LIMIT 1
      FOR UPDATE
    `,
    [userId, attendanceId]
  );

  const ledgerRow = ledgerRows[0] ?? null;

  if (!ledgerRow) {
    return {
      revokedCoins: 0,
      currentCoinBalance: Number(userRow.coinBalance ?? 0)
    };
  }

  const revokedCoins = Math.max(Number(ledgerRow.deltaCoins ?? 0), 0);

  await connection.execute(
    `
      DELETE FROM user_coin_ledger
      WHERE entry_id = ?
      LIMIT 1
    `,
    [ledgerRow.entryId]
  );

  if (revokedCoins > 0) {
    await connection.execute(
      `
        UPDATE users
        SET coin_balance = GREATEST(coin_balance - ?, 0)
        WHERE user_id = ?
        LIMIT 1
      `,
      [revokedCoins, userId]
    );
  }

  return {
    revokedCoins,
    currentCoinBalance: Math.max(Number(userRow.coinBalance ?? 0) - revokedCoins, 0)
  };
}

export async function getUserCoinBalance(connection, userId) {
  if (!userId) {
    return 0;
  }

  const [rows] = await connection.execute(
    `
      SELECT
        coin_balance AS coinBalance
      FROM users
      WHERE user_id = ?
      LIMIT 1
    `,
    [userId]
  );

  return Number(rows[0]?.coinBalance ?? 0);
}

function mapWalletEntry(row) {
  return {
    entryId: row.entryId,
    deltaCoins: Number(row.deltaCoins ?? 0),
    reasonCode: row.reasonCode,
    description: row.description ?? null,
    createdAt: toIsoOrNull(row.createdAt),
    event:
      row.eventId
        ? {
            eventId: row.eventId,
            title: row.eventTitle ?? "Evento",
            eventType: row.eventType ?? null,
            eventTypeLabel: row.eventType ? getEventTypeLabel(row.eventType) : null
          }
        : null
  };
}

export async function getWalletSnapshotForUser({ userId, limit = 40 }) {
  const normalizedLimit = Math.min(Math.max(Number(limit) || 40, 1), 100);
  const connection = await getDbPool().getConnection();

  try {
    const [userRows] = await connection.execute(
      `
        SELECT
          coin_balance AS coinBalance
        FROM users
        WHERE user_id = ?
          AND deleted_at IS NULL
        LIMIT 1
      `,
      [userId]
    );

    const userRow = userRows[0] ?? null;

    if (!userRow) {
      throw createDomainError("AUTH_USER_NOT_FOUND", "La cuenta ya no esta disponible.", 404);
    }

    const [entryRows] = await connection.execute(
      `
        SELECT
          ledger.entry_id AS entryId,
          ledger.delta_coins AS deltaCoins,
          ledger.reason_code AS reasonCode,
          ledger.description,
          ledger.created_at AS createdAt,
          e.event_id AS eventId,
          e.title AS eventTitle,
          e.event_type AS eventType
        FROM user_coin_ledger ledger
        LEFT JOIN events e
          ON e.event_id = ledger.event_id
        WHERE ledger.user_id = ?
        ORDER BY ledger.created_at DESC
        LIMIT ?
      `,
      [userId, normalizedLimit]
    );

    return {
      coinBalance: Number(userRow.coinBalance ?? 0),
      entries: entryRows.map(mapWalletEntry)
    };
  } finally {
    connection.release();
  }
}

function mapProfileAttendanceRow(row) {
  return {
    attendanceId: row.attendanceId,
    checkedInAt: toIsoOrNull(row.checkedInAt),
    awardedCoins: Number(row.awardedCoins ?? 0),
    event: {
      eventId: row.eventId,
      title: row.eventTitle ?? "Evento",
      eventType: row.eventType ?? null,
      eventTypeLabel: row.eventType ? getEventTypeLabel(row.eventType) : null,
      locationText: row.locationText ?? null,
      startsAt: toIsoOrNull(row.startsAt),
      endsAt: toIsoOrNull(row.endsAt),
      sectionScope: row.sectionScope ?? null,
      sectionScopeLabel: row.sectionScope ? formatSectionLabel(row.sectionScope) : "Todo el grupo"
    }
  };
}

export async function getProfileActivityForUser({ userId, limit = 12 }) {
  const normalizedLimit = Math.min(Math.max(Number(limit) || 12, 1), 40);
  const connection = await getDbPool().getConnection();

  try {
    const [rows] = await connection.execute(
      `
        SELECT
          attendance.attendance_id AS attendanceId,
          attendance.checked_in_at AS checkedInAt,
          COALESCE(ledger.delta_coins, 0) AS awardedCoins,
          e.event_id AS eventId,
          e.title AS eventTitle,
          e.event_type AS eventType,
          e.location_text AS locationText,
          e.starts_at AS startsAt,
          e.ends_at AS endsAt,
          e.section_scope_code AS sectionScope
        FROM event_attendances attendance
        INNER JOIN events e
          ON e.event_id = attendance.event_id
        LEFT JOIN user_coin_ledger ledger
          ON ledger.attendance_id = attendance.attendance_id
        WHERE attendance.user_id = ?
        ORDER BY attendance.checked_in_at DESC
        LIMIT ?
      `,
      [userId, normalizedLimit]
    );

    return {
      items: rows.map(mapProfileAttendanceRow)
    };
  } finally {
    connection.release();
  }
}
