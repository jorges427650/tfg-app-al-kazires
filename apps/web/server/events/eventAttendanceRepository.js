/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/events/eventAttendanceRepository.js
 * Modulo principal: server/events
 * Rol del fichero: Repositorio de persistencia y reglas de aplicacion del dominio eventos backend. Orquesta consultas, transacciones y normalizacion de datos.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/shared/domainError.js
 * - apps/web/server/db/pool.js
 * - apps/web/domain/organization/sectionCatalog.js
 * - apps/web/domain/events/eventAttendancePolicy.js
 * - apps/web/server/events/eventRepository.js
 * - apps/web/server/wallet/walletRepository.js
 *
 * Puntos de entrada / bloques principales:
 * - getEventAttendanceState()
 * - openEventAttendancePin()
 * - closeEventAttendancePin()
 * - checkInToEventWithPin()
 * - cancelEventAttendance()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { randomInt, randomUUID } from "node:crypto";
import { createDomainError } from "../shared/domainError.js";
import { getDbPool } from "../db/pool.js";
import { formatSectionLabel } from "../../domain/organization/sectionCatalog.js";
import {
  resolveEventAttendancePinExpiration,
  resolveEventAttendancePinOpenWindow
} from "../../domain/events/eventAttendancePolicy.js";
import { canManageEvents, getReadableEventRecord } from "./eventRepository.js";
import { notifyEventAttendancePinOpened } from "../notifications/domainNotifications.js";
import {
  awardEventAttendanceCoins,
  getUserCoinBalance,
  revokeEventAttendanceCoins
} from "../wallet/walletRepository.js";

const ATTENDANCE_SOURCE_APP_PIN = "APP_PIN";
const PIN_CODE_LENGTH = 6;
const RECENT_ATTENDEES_LIMIT = 8;

function toIsoOrNull(value) {
  if (!value) {
    return null;
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate.toISOString();
}

function buildPinStatus(pinRow, now = new Date(), eventStartsAt = null) {
  if (!pinRow?.pinCode || pinRow.revokedAt) {
    return {
      status: "closed",
      isOpen: false,
      remainingSeconds: null
    };
  }

  const expiresAt = pinRow.expiresAt ? new Date(pinRow.expiresAt) : null;

  if (!expiresAt || Number.isNaN(expiresAt.getTime())) {
    return {
      status: "closed",
      isOpen: false,
      remainingSeconds: null
    };
  }

  if (eventStartsAt) {
    const openWindow = resolveEventAttendancePinOpenWindow({
      startsAt: eventStartsAt,
      now
    });

    if (!openWindow.canOpen) {
      return {
        status: openWindow.reason === "after_activity_window" ? "expired" : "closed",
        isOpen: false,
        remainingSeconds: 0
      };
    }
  }

  const remainingMs = expiresAt.getTime() - now.getTime();

  if (remainingMs <= 0) {
    return {
      status: "expired",
      isOpen: false,
      remainingSeconds: 0
    };
  }

  return {
    status: "open",
    isOpen: true,
    remainingSeconds: Math.ceil(remainingMs / 1000)
  };
}

function mapRecentAttendeeRow(row) {
  return {
    attendanceId: row.attendanceId,
    userId: row.userId,
    fullName: row.fullName ?? "Usuario del grupo",
    section: row.section ?? null,
    sectionLabel: row.section ? formatSectionLabel(row.section) : null,
    awardedCoins: Number(row.awardedCoins ?? 0),
    checkedInAt: toIsoOrNull(row.checkedInAt)
  };
}

function mapAttendanceState({
  eventId,
  eventRow,
  session,
  pinRow,
  currentAttendanceRow,
  summaryRow,
  recentAttendeeRows
}) {
  const canManagePin = canManageEvents(session);
  const now = new Date();
  const pinStatus = buildPinStatus(pinRow, now, eventRow?.startsAt);
  const pinOpenWindow = resolveEventAttendancePinOpenWindow({
    startsAt: eventRow?.startsAt,
    now
  });

  return {
    eventId,
    canManagePin,
    pin: {
      status: pinStatus.status,
      isOpen: pinStatus.isOpen,
      code: canManagePin && pinStatus.isOpen ? pinRow?.pinCode ?? null : null,
      version: Number(pinRow?.pinVersion ?? 0),
      openedAt: toIsoOrNull(pinRow?.openedAt),
      expiresAt: toIsoOrNull(pinRow?.expiresAt),
      closedAt: toIsoOrNull(pinRow?.revokedAt),
      remainingSeconds: pinStatus.remainingSeconds,
      openWindow: canManagePin
        ? {
            canOpen: pinOpenWindow.canOpen,
            reason: pinOpenWindow.reason,
            opensAt: toIsoOrNull(pinOpenWindow.opensAt),
            closesAt: toIsoOrNull(pinOpenWindow.closesAt),
            timeZone: pinOpenWindow.timeZone
          }
        : null,
      openedBy:
        pinRow?.openedByUserId && pinRow?.openedByFullName
          ? {
              userId: pinRow.openedByUserId,
              fullName: pinRow.openedByFullName
            }
          : null
    },
    currentUserAttendance: {
      checkedIn: Boolean(currentAttendanceRow),
      checkedInAt: toIsoOrNull(currentAttendanceRow?.checkedInAt),
      source: currentAttendanceRow?.source ?? null
    },
    summary: {
      attendeeCount: Number(summaryRow?.attendeeCount ?? 0),
      lastCheckedInAt: toIsoOrNull(summaryRow?.lastCheckedInAt)
    },
    recentAttendees: canManagePin ? recentAttendeeRows.map(mapRecentAttendeeRow) : []
  };
}

function generatePinCode() {
  return String(randomInt(0, 10 ** PIN_CODE_LENGTH)).padStart(PIN_CODE_LENGTH, "0");
}

async function loadPinRow(connection, eventId, { forUpdate = false } = {}) {
  const [rows] = await connection.execute(
    `
      SELECT
        p.event_id AS eventId,
        p.pin_code AS pinCode,
        p.pin_version AS pinVersion,
        p.opened_by_user_id AS openedByUserId,
        p.opened_at AS openedAt,
        p.expires_at AS expiresAt,
        p.revoked_at AS revokedAt,
        opened_by.full_name AS openedByFullName
      FROM event_attendance_pins p
      LEFT JOIN users opened_by
        ON opened_by.user_id = p.opened_by_user_id
      WHERE p.event_id = ?
      LIMIT 1
      ${forUpdate ? "FOR UPDATE" : ""}
    `,
    [eventId]
  );

  return rows[0] ?? null;
}

async function loadCurrentAttendanceRow(connection, eventId, userId) {
  if (!userId) {
    return null;
  }

  const [rows] = await connection.execute(
    `
      SELECT
        attendance_id AS attendanceId,
        source,
        checked_in_at AS checkedInAt
      FROM event_attendances
      WHERE event_id = ?
        AND user_id = ?
      LIMIT 1
    `,
    [eventId, userId]
  );

  return rows[0] ?? null;
}

async function loadAttendanceSummaryRow(connection, eventId) {
  const [rows] = await connection.execute(
    `
      SELECT
        COUNT(*) AS attendeeCount,
        MAX(checked_in_at) AS lastCheckedInAt
      FROM event_attendances
      WHERE event_id = ?
    `,
    [eventId]
  );

  return rows[0] ?? null;
}

async function loadRecentAttendees(connection, eventId) {
  const [rows] = await connection.execute(
    `
      SELECT
        a.attendance_id AS attendanceId,
        a.user_id AS userId,
        a.checked_in_at AS checkedInAt,
        u.full_name AS fullName,
        u.section_code AS section,
        COALESCE(ledger.delta_coins, 0) AS awardedCoins
      FROM event_attendances a
      LEFT JOIN users u
        ON u.user_id = a.user_id
      LEFT JOIN user_coin_ledger ledger
        ON ledger.attendance_id = a.attendance_id
      WHERE a.event_id = ?
      ORDER BY a.checked_in_at DESC
      LIMIT ?
    `,
    [eventId, RECENT_ATTENDEES_LIMIT]
  );

  return rows;
}

async function readEventAttendanceState(connection, session, eventId) {
  const eventRow = await getReadableEventRecord(connection, session, eventId);

  const pinRow = await loadPinRow(connection, eventId);
  const currentAttendanceRow = await loadCurrentAttendanceRow(
    connection,
    eventId,
    session?.userId ?? null
  );
  const summaryRow = await loadAttendanceSummaryRow(connection, eventId);
  const recentAttendeeRows = canManageEvents(session)
    ? await loadRecentAttendees(connection, eventId)
    : [];

  return mapAttendanceState({
    eventId,
    eventRow,
    session,
    pinRow,
    currentAttendanceRow,
    summaryRow,
    recentAttendeeRows
  });
}

function assertOpenWindow(openWindow) {
  if (openWindow.canOpen) {
    return;
  }

  if (openWindow.reason === "before_activity_day") {
    throw createDomainError(
      "EVENT_ATTENDANCE_PIN_TOO_EARLY",
      "El PIN solo se puede abrir el dia de la actividad.",
      409
    );
  }

  if (openWindow.reason === "after_activity_window") {
    throw createDomainError(
      "EVENT_ATTENDANCE_PIN_WINDOW_ENDED",
      "La ventana para abrir el PIN ya termino. Solo se permite hasta el dia siguiente a la hora de inicio de la actividad.",
      409
    );
  }

  throw createDomainError(
    "EVENT_ATTENDANCE_PIN_WINDOW_INVALID",
    "No se pudo validar la fecha de la actividad para abrir el PIN.",
    409
  );
}

function assertActivePinRow(pinRow, eventStartsAt) {
  const pinStatus = buildPinStatus(pinRow, new Date(), eventStartsAt);

  if (!pinRow?.pinCode || pinStatus.status === "closed") {
    throw createDomainError(
      "EVENT_ATTENDANCE_PIN_CLOSED",
      "El PIN de asistencia no esta abierto ahora mismo.",
      409
    );
  }

  if (pinStatus.status === "expired") {
    throw createDomainError(
      "EVENT_ATTENDANCE_PIN_EXPIRED",
      "El PIN de asistencia ha caducado. Pide uno nuevo al coordinador.",
      409
    );
  }
}

export async function getEventAttendanceState(session, eventId) {
  const connection = await getDbPool().getConnection();

  try {
    return await readEventAttendanceState(connection, session, eventId);
  } finally {
    connection.release();
  }
}

export async function openEventAttendancePin({ session, eventId, durationSeconds }) {
  const connection = await getDbPool().getConnection();
  let attendanceState;
  let openedPinContext = null;

  try {
    await connection.beginTransaction();
    const eventRow = await getReadableEventRecord(connection, session, eventId);

    const existingPinRow = await loadPinRow(connection, eventId, { forUpdate: true });
    const nextPinCode = generatePinCode();
    const nextPinVersion = Number(existingPinRow?.pinVersion ?? 0) + 1;
    const pinExpiration = resolveEventAttendancePinExpiration({
      startsAt: eventRow.startsAt,
      durationSeconds,
      now: new Date()
    });

    if (!pinExpiration.durationSeconds) {
      throw createDomainError(
        "EVENT_ATTENDANCE_PIN_DURATION_INVALID",
        "Elige una duracion valida para el PIN.",
        400
      );
    }

    assertOpenWindow(pinExpiration);

    const expiresAt = pinExpiration.expiresAt;

    if (existingPinRow) {
      await connection.execute(
        `
          UPDATE event_attendance_pins
          SET
            pin_code = ?,
            pin_version = ?,
            opened_by_user_id = ?,
            opened_at = UTC_TIMESTAMP(),
            expires_at = ?,
            revoked_at = NULL
          WHERE event_id = ?
          LIMIT 1
        `,
        [nextPinCode, nextPinVersion, session?.userId ?? null, expiresAt, eventId]
      );
    } else {
      await connection.execute(
        `
          INSERT INTO event_attendance_pins (
            event_id,
            pin_code,
            pin_version,
            opened_by_user_id,
            opened_at,
            expires_at,
            revoked_at
          ) VALUES (?, ?, ?, ?, UTC_TIMESTAMP(), ?, NULL)
        `,
        [eventId, nextPinCode, nextPinVersion, session?.userId ?? null, expiresAt]
      );
    }

    await connection.commit();

    openedPinContext = {
      eventRow: {
        ...eventRow,
        eventId
      },
      pinVersion: nextPinVersion
    };
    attendanceState = await readEventAttendanceState(connection, session, eventId);
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}

    throw error;
  } finally {
    connection.release();
  }

  if (openedPinContext) {
    await notifyEventAttendancePinOpened(openedPinContext);
  }

  return attendanceState;
}

export async function closeEventAttendancePin({ session, eventId }) {
  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();
    await getReadableEventRecord(connection, session, eventId);

    const existingPinRow = await loadPinRow(connection, eventId, { forUpdate: true });

    if (existingPinRow?.pinCode) {
      await connection.execute(
        `
          UPDATE event_attendance_pins
          SET
            pin_code = NULL,
            expires_at = NULL,
            revoked_at = UTC_TIMESTAMP()
          WHERE event_id = ?
          LIMIT 1
        `,
        [eventId]
      );
    }

    await connection.commit();

    return await readEventAttendanceState(connection, session, eventId);
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}

    throw error;
  } finally {
    connection.release();
  }
}

export async function checkInToEventWithPin({ session, eventId, pinCode }) {
  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();
    const eventRow = await getReadableEventRecord(connection, session, eventId);

    const existingAttendanceRow = await loadCurrentAttendanceRow(connection, eventId, session?.userId ?? null);

    if (existingAttendanceRow) {
      const currentCoinBalance = await getUserCoinBalance(connection, session?.userId ?? null);
      await connection.commit();

      return {
        alreadyCheckedIn: true,
        awardedCoins: 0,
        currentCoinBalance,
        item: await readEventAttendanceState(connection, session, eventId)
      };
    }

    const activePinRow = await loadPinRow(connection, eventId, { forUpdate: true });
    assertActivePinRow(activePinRow, eventRow.startsAt);

    if (activePinRow.pinCode !== pinCode) {
      throw createDomainError(
        "EVENT_ATTENDANCE_PIN_INVALID",
        "El PIN introducido no coincide con el evento.",
        400
      );
    }

    const attendanceId = randomUUID();
    const [insertResult] = await connection.execute(
      `
        INSERT IGNORE INTO event_attendances (
          attendance_id,
          event_id,
          user_id,
          check_in_pin_version,
          source,
          checked_in_at,
          created_at
        ) VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())
      `,
      [
        attendanceId,
        eventId,
        session?.userId ?? null,
        Number(activePinRow.pinVersion ?? 1),
        ATTENDANCE_SOURCE_APP_PIN
      ]
    );

    let awardedCoins = 0;
    let currentCoinBalance = await getUserCoinBalance(connection, session?.userId ?? null);

    if (Number(insertResult?.affectedRows ?? 0) > 0) {
      const coinAwardResult = await awardEventAttendanceCoins(connection, {
        userId: session?.userId ?? null,
        attendanceId,
        eventRow
      });

      awardedCoins = Number(coinAwardResult.awardedCoins ?? 0);
      currentCoinBalance = Number(coinAwardResult.currentCoinBalance ?? currentCoinBalance);
    }

    await connection.commit();

    return {
      alreadyCheckedIn: !Number(insertResult?.affectedRows ?? 0),
      awardedCoins,
      currentCoinBalance,
      item: await readEventAttendanceState(connection, session, eventId)
    };
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}

    throw error;
  } finally {
    connection.release();
  }
}

async function loadAttendanceForManager(connection, eventId, attendanceId) {
  const [rows] = await connection.execute(
    `
      SELECT
        attendance_id AS attendanceId,
        event_id AS eventId,
        user_id AS userId
      FROM event_attendances
      WHERE event_id = ?
        AND attendance_id = ?
      LIMIT 1
      FOR UPDATE
    `,
    [eventId, attendanceId]
  );

  return rows[0] ?? null;
}

export async function cancelEventAttendance({ session, eventId, attendanceId }) {
  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();

    if (!canManageEvents(session)) {
      throw createDomainError(
        "EVENT_ATTENDANCE_FORBIDDEN",
        "No tienes permisos para anular asistencias en este evento.",
        403
      );
    }

    await getReadableEventRecord(connection, session, eventId);
    const attendanceRow = await loadAttendanceForManager(connection, eventId, attendanceId);

    if (!attendanceRow) {
      throw createDomainError(
        "EVENT_ATTENDANCE_NOT_FOUND",
        "La asistencia indicada ya no existe en este evento.",
        404
      );
    }

    const coinRevokeResult = await revokeEventAttendanceCoins(connection, {
      userId: attendanceRow.userId,
      attendanceId
    });

    await connection.execute(
      `
        DELETE FROM event_attendances
        WHERE attendance_id = ?
          AND event_id = ?
        LIMIT 1
      `,
      [attendanceId, eventId]
    );

    await connection.commit();

    return {
      revokedAttendanceId: attendanceId,
      revokedUserId: attendanceRow.userId,
      revokedCoins: Number(coinRevokeResult.revokedCoins ?? 0),
      currentCoinBalance: Number(coinRevokeResult.currentCoinBalance ?? 0),
      item: await readEventAttendanceState(connection, session, eventId)
    };
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}

    throw error;
  } finally {
    connection.release();
  }
}
