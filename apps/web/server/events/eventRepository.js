/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/events/eventRepository.js
 * Modulo principal: server/events
 * Rol del fichero: Repositorio de persistencia y consulta del dominio eventos. Resuelve lecturas, filtros, mutaciones, soporte multimedia y detalles reutilizados por paneles y vistas publicas.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/db/pool.js
 * - apps/web/server/shared/domainError.js
 * - apps/web/server/media/mediaStorage.js
 * - apps/web/server/media/imageReference.js
 * - apps/web/domain/access/roleAccess.js
 * - apps/web/domain/events/eventCatalog.js
 * - apps/web/domain/organization/sectionCatalog.js
 *
 * Puntos de entrada / bloques principales:
 * - canManageEvents()
 * - listReadableEvents()
 * - getReadableEventById()
 * - getReadableEventRecord()
 * - createEvent()
 * - updateEvent()
 * - deleteEvent()
 * - pruneExpiredEventCoverImages()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { randomUUID } from "node:crypto";
import { getDbPool } from "../db/pool.js";
import { createDomainError } from "../shared/domainError.js";
import {
  deleteManagedMediaFile,
  resolveManagedImageReference
} from "../media/mediaStorage.js";
import {
  isImageDataUrl,
  isManagedImageReference,
  normalizeOptionalImageReference
} from "../media/imageReference.js";
import { resolveReadableImageReference } from "../media/readableImageReference.js";
import {
  EVENT_CREATOR_ROLE_CODES,
  EVENT_MANAGER_ROLE_CODES,
  hasAnyRole
} from "../../domain/access/roleAccess.js";
import { getDefaultCoinRewardForEventType, getEventTypeLabel } from "../../domain/events/eventCatalog.js";
import { EVENT_SCOPE_CODES, formatSectionLabel } from "../../domain/organization/sectionCatalog.js";

const EVENT_COVER_MEDIA_CATEGORY = "events/covers";
const EVENT_RUNTIME_STATE_ID = 1;

// Access helpers are intentionally tiny because routes and UI reuse the same
// permission model when deciding whether an event is readable or manageable.
export function canManageEvents(session) {
  const roleCodes = session?.roleCodes ?? [];
  return hasAnyRole(roleCodes, EVENT_MANAGER_ROLE_CODES);
}

function canCreateEvents(session) {
  const roleCodes = session?.roleCodes ?? [];
  return hasAnyRole(roleCodes, EVENT_CREATOR_ROLE_CODES);
}

function isSectionCoordinator(session) {
  const roleCodes = session?.roleCodes ?? [];
  return hasAnyRole(roleCodes, ["COORD_SECCION"]);
}

function normalizeSectionScope(value) {
  const normalizedValue = String(value ?? "")
    .trim()
    .toLowerCase();

  return normalizedValue.length ? normalizedValue : null;
}

function isAllowedEventSectionScope(sectionScope) {
  return Boolean(sectionScope) && EVENT_SCOPE_CODES.includes(sectionScope);
}

// Rows are mapped once here so every caller receives the same API shape and
// all date/media normalization stays centralized.
function mapEventRow(row) {
  return {
    eventId: row.eventId,
    title: row.title,
    eventType: row.eventType,
    eventTypeLabel: getEventTypeLabel(row.eventType),
    coverImageUrl: row.coverImageUrl ?? null,
    shortDescription: row.shortDescription,
    longDescription: row.longDescription,
    locationText: row.locationText,
    startsAt: new Date(row.startsAt).toISOString(),
    endsAt: new Date(row.endsAt).toISOString(),
    sectionScope: row.sectionScope ?? null,
    sectionScopeLabel: row.sectionScope ? formatSectionLabel(row.sectionScope) : "Todo el grupo",
    coinReward: Number(row.coinReward ?? getDefaultCoinRewardForEventType(row.eventType)),
    isPublished: Boolean(row.isPublished),
    createdBy: row.createdBy ?? null,
    createdAt: new Date(row.createdAt).toISOString(),
    updatedAt: new Date(row.updatedAt).toISOString()
  };
}

export function buildReadableEventFilter(session) {
  if (canManageEvents(session)) {
    return {
      whereClause: "WHERE 1 = 1",
      params: []
    };
  }

  const sectionScope = normalizeSectionScope(session?.section);

  if (isSectionCoordinator(session) && isAllowedEventSectionScope(sectionScope)) {
    return {
      whereClause: `
        WHERE e.section_scope_code = ?
          OR (
            e.is_published = TRUE
            AND (e.section_scope_code IS NULL OR e.section_scope_code = 'kraal')
          )
      `,
      params: [sectionScope]
    };
  }

  return {
    whereClause: `
      WHERE e.is_published = TRUE
        AND (
          e.section_scope_code IS NULL
          OR e.section_scope_code = 'kraal'
          OR e.section_scope_code = ?
        )
    `,
    params: [sectionScope ?? ""]
  };
}

export function buildReadableEventByIdFilter(session) {
  const { whereClause, params } = buildReadableEventFilter(session);
  const readablePredicate = whereClause.trim().replace(/^WHERE\s+/i, "").trim();

  return {
    whereClause: `WHERE e.event_id = ? AND (${readablePredicate})`,
    params
  };
}

export function resolveEventCreationSectionScope(session, requestedSectionScope) {
  const normalizedRequestedScope = normalizeSectionScope(requestedSectionScope);

  if (canManageEvents(session)) {
    return normalizedRequestedScope;
  }

  if (!canCreateEvents(session)) {
    throw createDomainError("EVENT_CREATE_FORBIDDEN", "No tienes permisos para crear eventos.", 403);
  }

  const sessionSectionScope = normalizeSectionScope(session?.section);

  if (!isAllowedEventSectionScope(sessionSectionScope)) {
    throw createDomainError(
      "EVENT_SCOPE_REQUIRED",
      "Esta cuenta necesita una seccion valida para crear eventos en la agenda.",
      403
    );
  }

  if (normalizedRequestedScope && normalizedRequestedScope !== sessionSectionScope) {
    throw createDomainError(
      "EVENT_SCOPE_FORBIDDEN",
      `Solo puedes crear eventos para ${formatSectionLabel(sessionSectionScope)}.`,
      403
    );
  }

  return sessionSectionScope;
}

// Legacy data may still hold inline data URLs. These helpers materialize them to
// managed storage without forcing callers to know about migration details.
async function cleanupManagedMediaFiles(imageReferences) {
  const items = Array.isArray(imageReferences) ? imageReferences : [imageReferences];

  await Promise.all(
    items
      .filter(Boolean)
      .map(async (imageReference) => {
        try {
          await deleteManagedMediaFile(imageReference);
        } catch (error) {
          console.error("[event-media] failed to remove managed image", {
            imageReference,
            message: error instanceof Error ? error.message : String(error)
          });
        }
      })
  );
}

function buildEventIdsPlaceholders(size) {
  return Array.from({ length: size }, () => "?").join(", ");
}

async function resolveReadableEventCoverImageUrl(imageReference, updatedAt) {
  return resolveReadableImageReference(imageReference, updatedAt);
}

async function prepareReadableEventRow(row) {
  return {
    ...row,
    coverImageUrl: await resolveReadableEventCoverImageUrl(row.coverImageUrl, row.updatedAt)
  };
}

// Any write that changes event visibility or content bumps the runtime state so
// realtime consumers can detect that the catalog changed.
async function touchEventRuntimeState(connection) {
  await connection.execute(
    `
      INSERT INTO event_runtime_state (
        state_id,
        events_version,
        last_changed_at
      ) VALUES (?, 1, UTC_TIMESTAMP())
      ON DUPLICATE KEY UPDATE
        events_version = events_version + 1,
        last_changed_at = UTC_TIMESTAMP()
    `,
    [EVENT_RUNTIME_STATE_ID]
  );
}

async function materializeLegacyEventCoverReference(connection, row) {
  const normalizedCoverImageUrl = normalizeOptionalImageReference(row.coverImageUrl);

  if (!normalizedCoverImageUrl && !row.coverImageUrl) {
    return row;
  }

  const createdImageReferences = [];

  try {
    const nextCoverImageUrl = isImageDataUrl(normalizedCoverImageUrl)
      ? await resolveManagedImageReference({
          value: normalizedCoverImageUrl,
          category: EVENT_COVER_MEDIA_CATEGORY,
          fileNameBase: row.eventId
        })
      : normalizedCoverImageUrl;

    if (isImageDataUrl(normalizedCoverImageUrl) && nextCoverImageUrl) {
      createdImageReferences.push(nextCoverImageUrl);
    }

    if (nextCoverImageUrl === row.coverImageUrl) {
      return row;
    }

    await connection.execute(
      `
        UPDATE events
        SET cover_image_url = ?
        WHERE event_id = ?
        LIMIT 1
      `,
      [nextCoverImageUrl, row.eventId]
    );

    return {
      ...row,
      coverImageUrl: nextCoverImageUrl
    };
  } catch (error) {
    await cleanupManagedMediaFiles(createdImageReferences);
    console.error("[event-media] failed to materialize event cover", {
      eventId: row.eventId,
      message: error instanceof Error ? error.message : String(error)
    });
    return {
      ...row,
      coverImageUrl: normalizedCoverImageUrl
    };
  }
}

async function materializeLegacyEventRows(connection, rows) {
  const items = [];

  for (const row of rows) {
    items.push(await materializeLegacyEventCoverReference(connection, row));
  }

  return items;
}

async function resolveEventCoverImageReference(coverImageUrl, eventId, createdImageReferences) {
  const normalizedCoverImageUrl = normalizeOptionalImageReference(coverImageUrl);

  if (!normalizedCoverImageUrl) {
    return null;
  }

  const nextCoverImageUrl = isImageDataUrl(normalizedCoverImageUrl)
    ? await resolveManagedImageReference({
        value: normalizedCoverImageUrl,
        category: EVENT_COVER_MEDIA_CATEGORY,
        fileNameBase: eventId
      })
    : normalizedCoverImageUrl;

  if (isImageDataUrl(normalizedCoverImageUrl) && nextCoverImageUrl && !eventId) {
    createdImageReferences.push(nextCoverImageUrl);
  }

  return nextCoverImageUrl;
}

export async function listReadableEvents(session) {
  const { whereClause, params } = buildReadableEventFilter(session);
  const connection = await getDbPool().getConnection();

  try {
    const [rows] = await connection.execute(
      `
        SELECT
          e.event_id AS eventId,
          e.title,
          e.event_type AS eventType,
          e.cover_image_url AS coverImageUrl,
          e.short_description AS shortDescription,
          e.long_description AS longDescription,
          e.location_text AS locationText,
          e.starts_at AS startsAt,
          e.ends_at AS endsAt,
          e.section_scope_code AS sectionScope,
          e.coin_reward AS coinReward,
          e.is_published AS isPublished,
          e.created_by AS createdBy,
          e.created_at AS createdAt,
          e.updated_at AS updatedAt
        FROM events e
        ${whereClause}
        ORDER BY
          CASE WHEN e.ends_at >= UTC_TIMESTAMP() THEN 0 ELSE 1 END ASC,
          CASE WHEN e.ends_at >= UTC_TIMESTAMP() THEN e.starts_at END ASC,
          CASE WHEN e.ends_at < UTC_TIMESTAMP() THEN e.starts_at END DESC
        LIMIT 48
      `,
      params
    );
    const materializedRows = await materializeLegacyEventRows(connection, rows);
    const readableRows = await Promise.all(materializedRows.map(prepareReadableEventRow));

    return readableRows.map(mapEventRow);
  } finally {
    connection.release();
  }
}

export async function getReadableEventById(session, eventId) {
  const connection = await getDbPool().getConnection();

  try {
    const eventRow = await getReadableEventRecord(connection, session, eventId);
    const materializedEventRow = await materializeLegacyEventCoverReference(connection, eventRow);
    const readableEventRow = await prepareReadableEventRow(materializedEventRow);
    return mapEventRow(readableEventRow);
  } finally {
    connection.release();
  }
}

export async function getReadableEventRecord(connection, session, eventId) {
  const { whereClause, params } = buildReadableEventByIdFilter(session);
  const [rows] = await connection.execute(
    `
      SELECT
        e.event_id AS eventId,
        e.title,
        e.event_type AS eventType,
        e.cover_image_url AS coverImageUrl,
        e.short_description AS shortDescription,
        e.long_description AS longDescription,
        e.location_text AS locationText,
        e.starts_at AS startsAt,
        e.ends_at AS endsAt,
        e.section_scope_code AS sectionScope,
        e.coin_reward AS coinReward,
        e.is_published AS isPublished,
        e.created_by AS createdBy,
        e.created_at AS createdAt,
        e.updated_at AS updatedAt
      FROM events e
      ${whereClause}
      LIMIT 1
    `,
    [eventId, ...params]
  );

  const eventRow = rows[0] ?? null;

  if (!eventRow) {
    throw createDomainError("EVENT_NOT_FOUND", "No hemos encontrado el evento solicitado.", 404);
  }

  return eventRow;
}

export async function createEvent({
  session,
  title,
  eventType,
  coverImageUrl = null,
  shortDescription,
  longDescription,
  locationText,
  startsAt,
  endsAt,
  sectionScope = null,
  coinReward,
  isPublished = true,
  createdBy = null
}) {
  const eventId = randomUUID();
  const normalizedCoinReward = Number.isInteger(coinReward)
    ? coinReward
    : getDefaultCoinRewardForEventType(eventType);
  const resolvedSectionScope = resolveEventCreationSectionScope(session, sectionScope);
  const createdImageReferences = [];
  const connection = await getDbPool().getConnection();

  try {
    const nextCoverImageUrl = await resolveEventCoverImageReference(coverImageUrl, eventId, createdImageReferences);

    await connection.beginTransaction();

    await connection.execute(
      `
        INSERT INTO events (
          event_id,
          title,
          event_type,
          cover_image_url,
          short_description,
          long_description,
          location_text,
          starts_at,
          ends_at,
          section_scope_code,
          coin_reward,
          is_published,
          created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        eventId,
        title,
        eventType,
        nextCoverImageUrl,
        shortDescription,
        longDescription,
        locationText,
        new Date(startsAt),
        new Date(endsAt),
        resolvedSectionScope,
        normalizedCoinReward,
        isPublished,
        createdBy
      ]
    );

    await touchEventRuntimeState(connection);
    await connection.commit();
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}
    await cleanupManagedMediaFiles(createdImageReferences);
    throw error;
  } finally {
    connection.release();
  }

  return getReadableEventById(
    session ?? {
      roleCodes: EVENT_MANAGER_ROLE_CODES,
      section: null
    },
    eventId
  );
}

export async function updateEvent(
  eventId,
  {
    title,
    eventType,
    coverImageUrl = null,
    shortDescription,
    longDescription,
    locationText,
    startsAt,
    endsAt,
    sectionScope = null,
    coinReward,
    isPublished = true
  }
) {
  const normalizedCoinReward = Number.isInteger(coinReward)
    ? coinReward
    : getDefaultCoinRewardForEventType(eventType);
  const createdImageReferences = [];
  const connection = await getDbPool().getConnection();

  try {
    const nextCoverImageUrl = await resolveEventCoverImageReference(coverImageUrl, eventId, createdImageReferences);

    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `
        SELECT
          event_id AS eventId
        FROM events
        WHERE event_id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [eventId]
    );

    const existingRow = rows[0] ?? null;

    if (!existingRow) {
      throw createDomainError("EVENT_NOT_FOUND", "No hemos encontrado el evento solicitado.", 404);
    }

    // Keep replaced media files available for stale tabs and installed PWAs
    // that may still render the previous URL before their API cache refreshes.
    await connection.execute(
      `
        UPDATE events
        SET
          title = ?,
          event_type = ?,
          cover_image_url = ?,
          short_description = ?,
          long_description = ?,
          location_text = ?,
          starts_at = ?,
          ends_at = ?,
          section_scope_code = ?,
          coin_reward = ?,
          is_published = ?,
          updated_at = UTC_TIMESTAMP(3)
        WHERE event_id = ?
        LIMIT 1
      `,
      [
        title,
        eventType,
        nextCoverImageUrl,
        shortDescription,
        longDescription,
        locationText,
        new Date(startsAt),
        new Date(endsAt),
        sectionScope,
        normalizedCoinReward,
        isPublished,
        eventId
      ]
    );

    await touchEventRuntimeState(connection);
    await connection.commit();
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}
    await cleanupManagedMediaFiles(createdImageReferences);
    throw error;
  } finally {
    connection.release();
  }

  return getReadableEventById(
    {
      roleCodes: EVENT_MANAGER_ROLE_CODES,
      section: null
    },
    eventId
  );
}

export async function deleteEvent(eventId) {
  const connection = await getDbPool().getConnection();
  let obsoleteManagedImageReference = null;

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `
        SELECT
          cover_image_url AS coverImageUrl
        FROM events
        WHERE event_id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [eventId]
    );

    const existingRow = rows[0] ?? null;

    if (!existingRow) {
      throw createDomainError("EVENT_NOT_FOUND", "No hemos encontrado el evento solicitado.", 404);
    }

    const previousCoverImageUrl = normalizeOptionalImageReference(existingRow.coverImageUrl);

    await connection.execute(
      `
        DELETE FROM events
        WHERE event_id = ?
        LIMIT 1
      `,
      [eventId]
    );

    await touchEventRuntimeState(connection);
    await connection.commit();

    if (previousCoverImageUrl && isManagedImageReference(previousCoverImageUrl)) {
      obsoleteManagedImageReference = previousCoverImageUrl;
    }
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}
    throw error;
  } finally {
    connection.release();
  }

  if (obsoleteManagedImageReference) {
    await cleanupManagedMediaFiles(obsoleteManagedImageReference);
  }

  return {
    eventId
  };
}

export async function pruneExpiredEventCoverImages({ retentionDays = 365, batchSize = 50 } = {}) {
  const normalizedRetentionDays = Math.max(Number(retentionDays) || 365, 30);
  const normalizedBatchSize = Math.min(Math.max(Number(batchSize) || 50, 1), 250);
  const cutoffDate = new Date(Date.now() - normalizedRetentionDays * 24 * 60 * 60 * 1000);
  const connection = await getDbPool().getConnection();
  let checkedCount = 0;
  let prunedCount = 0;

  try {
    while (true) {
      await connection.beginTransaction();

      const [rows] = await connection.execute(
        `
          SELECT
            event_id AS eventId,
            cover_image_url AS coverImageUrl
          FROM events
          WHERE ends_at < ?
            AND cover_image_url IS NOT NULL
          ORDER BY ends_at ASC
          LIMIT ?
          FOR UPDATE
        `,
        [cutoffDate, normalizedBatchSize]
      );

      if (!rows.length) {
        await connection.commit();
        break;
      }

      checkedCount += rows.length;
      const removableRows = rows.filter((row) => normalizeOptionalImageReference(row.coverImageUrl));

      if (removableRows.length) {
        const eventIds = removableRows.map((row) => row.eventId);
        const placeholders = buildEventIdsPlaceholders(eventIds.length);

        await connection.execute(
          `
            UPDATE events
            SET cover_image_url = NULL
            WHERE event_id IN (${placeholders})
          `,
          eventIds
        );

        await touchEventRuntimeState(connection);

        await connection.commit();

        prunedCount += removableRows.length;
        await cleanupManagedMediaFiles(
          removableRows
            .map((row) => row.coverImageUrl)
            .filter((coverImageUrl) => isManagedImageReference(coverImageUrl))
        );
      } else {
        await connection.commit();
      }

      if (rows.length < normalizedBatchSize) {
        break;
      }
    }

    return {
      checkedCount,
      prunedCount,
      cutoffIso: cutoffDate.toISOString()
    };
  } finally {
    connection.release();
  }
}
