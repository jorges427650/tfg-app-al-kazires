/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/profile/profileRepository.js
 * Modulo principal: server/profile
 * Rol del fichero: Repositorio backend del dominio profile. Centraliza lecturas
 * de actividad y normalizacion de datos propios del perfil autenticado.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-19
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/db/pool.js
 * - apps/web/domain/events/eventCatalog.js
 * - apps/web/domain/organization/sectionCatalog.js
 *
 * Puntos de entrada / bloques principales:
 * - getProfileActivityForUser()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { getEventTypeLabel } from "../../domain/events/eventCatalog.js";
import { formatSectionLabel } from "../../domain/organization/sectionCatalog.js";
import { getDbPool } from "../db/pool.js";

function toIsoOrNull(value) {
  if (!value) {
    return null;
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate.toISOString();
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
