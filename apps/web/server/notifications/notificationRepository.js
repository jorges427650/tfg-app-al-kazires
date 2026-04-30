/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/notifications/notificationRepository.js
 * Modulo principal: server/notifications
 * Rol del fichero: Repositorio de notificaciones persistentes, suscripciones push y consultas de destinatarios.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-27
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/db/pool.js
 *
 * Puntos de entrada / bloques principales:
 * - createNotificationsForRecipients()
 * - listOwnNotifications()
 * - upsertPushSubscription()
 * - listEventReminderTargets()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { createHash, randomUUID } from "node:crypto";
import { getDbPool } from "../db/pool.js";
import { createDomainError } from "../shared/domainError.js";

const NOTIFICATION_RUNTIME_STATE_ID = 1;
const DEFAULT_NOTIFICATION_LIMIT = 30;
const MAX_NOTIFICATION_LIMIT = 80;
const REMINDER_WINDOW_BEFORE_HOURS = 23;
const REMINDER_WINDOW_AFTER_HOURS = 25;
const ADMIN_NOTIFICATION_ROLE_CODES = ["ADMIN"];
const MERCH_STAFF_ROLE_CODES = ["ADMIN", "MERCH"];
const EVENT_COORDINATOR_ROLE_CODES = ["ADMIN", "COORD_GRUPO"];

function normalizeText(value, maxLength = 500) {
  return String(value ?? "").trim().slice(0, maxLength);
}

function normalizeHostname(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/^\[(.*)\]$/, "$1")
    .replace(/\.$/, "");
}

function isPrivateIpv4Address(hostname) {
  const parts = hostname.split(".");

  if (parts.length !== 4) {
    return false;
  }

  const octets = parts.map((part) => Number.parseInt(part, 10));

  if (
    octets.some(
      (octet, index) =>
        !Number.isInteger(octet) ||
        String(octet) !== parts[index] ||
        octet < 0 ||
        octet > 255
    )
  ) {
    return false;
  }

  const [first, second] = octets;

  return (
    first === 0 ||
    first === 10 ||
    first === 127 ||
    (first === 100 && second >= 64 && second <= 127) ||
    (first === 169 && second === 254) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168) ||
    (first === 198 && (second === 18 || second === 19)) ||
    first >= 224
  );
}

function isPrivateIpv6Address(hostname) {
  return (
    hostname === "::" ||
    hostname === "::1" ||
    hostname.startsWith("fc") ||
    hostname.startsWith("fd") ||
    hostname.startsWith("fe80:")
  );
}

function isBlockedPushEndpointHostname(hostname) {
  const normalizedHostname = normalizeHostname(hostname);

  return (
    !normalizedHostname ||
    normalizedHostname === "localhost" ||
    normalizedHostname.endsWith(".localhost") ||
    normalizedHostname.endsWith(".local") ||
    normalizedHostname.includes(":") ||
    isPrivateIpv4Address(normalizedHostname) ||
    isPrivateIpv6Address(normalizedHostname)
  );
}

export function isValidPushSubscriptionEndpoint(value) {
  if (typeof value !== "string" || !value.trim()) {
    return false;
  }

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !isBlockedPushEndpointHostname(url.hostname)
    );
  } catch {
    return false;
  }
}

function normalizePath(value) {
  const normalizedValue = normalizeText(value, 500);

  if (!normalizedValue || !normalizedValue.startsWith("/")) {
    return "/";
  }

  return normalizedValue;
}

function normalizeLimit(value) {
  const parsedLimit = Number.parseInt(value, 10);
  const safeLimit = Number.isFinite(parsedLimit) ? parsedLimit : DEFAULT_NOTIFICATION_LIMIT;
  return Math.min(Math.max(safeLimit, 1), MAX_NOTIFICATION_LIMIT);
}

function safeParseJson(value, fallbackValue = {}) {
  if (typeof value !== "string" || !value.trim()) {
    return fallbackValue;
  }

  try {
    return JSON.parse(value);
  } catch {
    return fallbackValue;
  }
}

function toIsoString(value) {
  if (!value) {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function uniqueUserIds(userIds) {
  return [
    ...new Set(
      (Array.isArray(userIds) ? userIds : [])
        .map((userId) => normalizeText(userId, 64))
        .filter(Boolean)
    )
  ];
}

function createRoleCodePlaceholders(roleCodes) {
  return roleCodes.map(() => "?").join(", ");
}

function normalizeUserAgent(userAgent) {
  return normalizeText(userAgent, 255) || null;
}

export function buildNotificationDedupeKey(...parts) {
  return parts
    .map((part) => normalizeText(part, 80))
    .filter(Boolean)
    .join(":")
    .slice(0, 190);
}

export function getPushSubscriptionEndpointHash(endpoint) {
  return createHash("sha256").update(String(endpoint ?? "")).digest("hex");
}

export function mapNotificationRow(row) {
  return {
    notificationId: row.notificationId,
    recipientUserId: row.recipientUserId,
    type: row.type,
    title: row.title,
    body: row.body,
    targetPath: row.targetPath || "/",
    metadata: safeParseJson(row.metadataJson, {}),
    dedupeKey: row.dedupeKey,
    readAt: toIsoString(row.readAt),
    createdAt: toIsoString(row.createdAt)
  };
}

export async function touchNotificationRuntimeState(connection = getDbPool()) {
  await connection.execute(
    `
      INSERT INTO notification_runtime_state (
        state_id,
        notifications_version,
        last_changed_at
      ) VALUES (?, 1, UTC_TIMESTAMP(3))
      ON DUPLICATE KEY UPDATE
        notifications_version = notifications_version + 1,
        last_changed_at = UTC_TIMESTAMP(3)
    `,
    [NOTIFICATION_RUNTIME_STATE_ID]
  );
}

export async function readNotificationsVersionSnapshot() {
  const [rows] = await getDbPool().execute(
    `
      SELECT
        notifications_version AS notificationsVersion,
        last_changed_at AS lastChangedAt
      FROM notification_runtime_state
      WHERE state_id = ?
      LIMIT 1
    `,
    [NOTIFICATION_RUNTIME_STATE_ID]
  );

  const row = rows[0] ?? null;

  return {
    version: Number(row?.notificationsVersion ?? 0),
    changedAt: toIsoString(row?.lastChangedAt)
  };
}

export async function listOwnNotifications({ userId, limit = DEFAULT_NOTIFICATION_LIMIT }) {
  const normalizedLimit = normalizeLimit(limit);
  const pool = getDbPool();
  const [rows] = await pool.execute(
    `
      SELECT
        notification_id AS notificationId,
        recipient_user_id AS recipientUserId,
        type,
        title,
        body,
        target_path AS targetPath,
        metadata_json AS metadataJson,
        dedupe_key AS dedupeKey,
        read_at AS readAt,
        created_at AS createdAt
      FROM notifications
      WHERE recipient_user_id = ?
      ORDER BY created_at DESC, notification_id DESC
      LIMIT ?
    `,
    [userId, normalizedLimit]
  );

  const [[unreadRow]] = await pool.execute(
    `
      SELECT COUNT(*) AS unreadCount
      FROM notifications
      WHERE recipient_user_id = ?
        AND read_at IS NULL
    `,
    [userId]
  );

  return {
    items: rows.map(mapNotificationRow),
    unreadCount: Number(unreadRow?.unreadCount ?? 0)
  };
}

export async function markNotificationRead({ userId, notificationId }) {
  const [result] = await getDbPool().execute(
    `
      UPDATE notifications
      SET read_at = COALESCE(read_at, UTC_TIMESTAMP(3))
      WHERE notification_id = ?
        AND recipient_user_id = ?
      LIMIT 1
    `,
    [notificationId, userId]
  );

  if (Number(result?.affectedRows ?? 0) > 0) {
    await touchNotificationRuntimeState();
  }

  return {
    notificationId,
    read: Number(result?.affectedRows ?? 0) > 0
  };
}

export async function markAllNotificationsRead({ userId }) {
  const [result] = await getDbPool().execute(
    `
      UPDATE notifications
      SET read_at = UTC_TIMESTAMP(3)
      WHERE recipient_user_id = ?
        AND read_at IS NULL
    `,
    [userId]
  );

  const readCount = Number(result?.affectedRows ?? 0);

  if (readCount > 0) {
    await touchNotificationRuntimeState();
  }

  return {
    readCount
  };
}

export async function createNotificationsForRecipients({
  connection = getDbPool(),
  recipientUserIds,
  type,
  title,
  body,
  targetPath = "/",
  metadata = {},
  dedupeKey
}) {
  const recipients = uniqueUserIds(recipientUserIds);
  const normalizedType = normalizeText(type, 64);
  const normalizedTitle = normalizeText(title, 160);
  const normalizedBody = normalizeText(body, 500);
  const normalizedTargetPath = normalizePath(targetPath);
  const normalizedDedupeKey = normalizeText(dedupeKey, 190);
  const metadataJson = JSON.stringify(metadata ?? {});
  const createdAt = new Date();
  const createdNotifications = [];

  if (
    !recipients.length ||
    !normalizedType ||
    !normalizedTitle ||
    !normalizedBody ||
    !normalizedDedupeKey
  ) {
    return createdNotifications;
  }

  for (const recipientUserId of recipients) {
    const notificationId = randomUUID();
    const [result] = await connection.execute(
      `
        INSERT IGNORE INTO notifications (
          notification_id,
          recipient_user_id,
          type,
          title,
          body,
          target_path,
          metadata_json,
          dedupe_key,
          created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3))
      `,
      [
        notificationId,
        recipientUserId,
        normalizedType,
        normalizedTitle,
        normalizedBody,
        normalizedTargetPath,
        metadataJson,
        normalizedDedupeKey
      ]
    );

    if (Number(result?.affectedRows ?? 0) !== 1) {
      continue;
    }

    createdNotifications.push({
      notificationId,
      recipientUserId,
      type: normalizedType,
      title: normalizedTitle,
      body: normalizedBody,
      targetPath: normalizedTargetPath,
      metadata: metadata ?? {},
      dedupeKey: normalizedDedupeKey,
      readAt: null,
      createdAt: createdAt.toISOString()
    });
  }

  if (createdNotifications.length) {
    await touchNotificationRuntimeState(connection);
  }

  return createdNotifications;
}

export async function safeCreateNotificationsForRecipients(options) {
  try {
    return await createNotificationsForRecipients(options);
  } catch (error) {
    console.error("[notifications] create failed", error);
    return [];
  }
}

async function listRecipientUserIdsByRoleCodes({ connection = getDbPool(), roleCodes, excludeUserId = null }) {
  if (!roleCodes.length) {
    return [];
  }

  const rolePlaceholders = createRoleCodePlaceholders(roleCodes);
  const params = [...roleCodes];
  const excludeClause = excludeUserId ? "AND u.user_id <> ?" : "";

  if (excludeUserId) {
    params.push(excludeUserId);
  }

  const [rows] = await connection.execute(
    `
      SELECT DISTINCT u.user_id AS userId
      FROM users u
      INNER JOIN user_roles ur
        ON ur.user_id = u.user_id
      INNER JOIN roles r
        ON r.role_id = ur.role_id
      WHERE u.is_active = TRUE
        AND u.deleted_at IS NULL
        AND r.code IN (${rolePlaceholders})
        ${excludeClause}
    `,
    params
  );

  return rows.map((row) => row.userId).filter(Boolean);
}

export function listAdminRecipientUserIds(options = {}) {
  return listRecipientUserIdsByRoleCodes({
    ...options,
    roleCodes: ADMIN_NOTIFICATION_ROLE_CODES
  });
}

export function listMerchStaffRecipientUserIds(options = {}) {
  return listRecipientUserIdsByRoleCodes({
    ...options,
    roleCodes: MERCH_STAFF_ROLE_CODES
  });
}

export async function listEventRecipientUserIds({ connection = getDbPool(), eventRow }) {
  if (!eventRow?.eventId || !eventRow?.isPublished) {
    return [];
  }

  const sectionScope = normalizeText(eventRow.sectionScope, 32);

  if (!sectionScope) {
    const [rows] = await connection.execute(
      `
        SELECT user_id AS userId
        FROM users
        WHERE is_active = TRUE
          AND deleted_at IS NULL
          AND notifications_event_updates_enabled = TRUE
      `
    );

    return rows.map((row) => row.userId).filter(Boolean);
  }

  const rolePlaceholders = createRoleCodePlaceholders(EVENT_COORDINATOR_ROLE_CODES);
  const [rows] = await connection.execute(
    `
      SELECT DISTINCT u.user_id AS userId
      FROM users u
      LEFT JOIN user_roles ur
        ON ur.user_id = u.user_id
      LEFT JOIN roles r
        ON r.role_id = ur.role_id
      WHERE u.is_active = TRUE
        AND u.deleted_at IS NULL
        AND u.notifications_event_updates_enabled = TRUE
        AND (
          u.section_code = ?
          OR r.code IN (${rolePlaceholders})
        )
    `,
    [sectionScope, ...EVENT_COORDINATOR_ROLE_CODES]
  );

  return rows.map((row) => row.userId).filter(Boolean);
}

export async function listEventReminderTargets({ connection = getDbPool(), now = new Date() } = {}) {
  const windowStart = new Date(now.getTime() + REMINDER_WINDOW_BEFORE_HOURS * 60 * 60 * 1000);
  const windowEnd = new Date(now.getTime() + REMINDER_WINDOW_AFTER_HOURS * 60 * 60 * 1000);
  const [eventRows] = await connection.execute(
    `
      SELECT
        event_id AS eventId,
        title,
        starts_at AS startsAt,
        section_scope_code AS sectionScope,
        is_published AS isPublished
      FROM events
      WHERE is_published = TRUE
        AND starts_at >= ?
        AND starts_at < ?
      ORDER BY starts_at ASC
      LIMIT 120
    `,
    [windowStart, windowEnd]
  );
  const targets = [];

  for (const eventRow of eventRows) {
    const recipients = await listEventRecipientUserIds({
      connection,
      eventRow: {
        ...eventRow,
        isPublished: Boolean(eventRow.isPublished)
      }
    });

    if (!recipients.length) {
      continue;
    }

    targets.push({
      event: {
        eventId: eventRow.eventId,
        title: eventRow.title,
        startsAt: toIsoString(eventRow.startsAt),
        sectionScope: eventRow.sectionScope ?? null,
        isPublished: Boolean(eventRow.isPublished)
      },
      recipientUserIds: recipients
    });
  }

  return targets;
}

export async function upsertPushSubscription({ userId, subscription, userAgent = null }) {
  const endpoint = normalizeText(subscription?.endpoint, 1000);
  const p256dhKey = normalizeText(subscription?.keys?.p256dh, 255);
  const authKey = normalizeText(subscription?.keys?.auth, 255);

  if (!userId || !isValidPushSubscriptionEndpoint(endpoint) || !p256dhKey || !authKey) {
    throw createDomainError(
      "PUSH_SUBSCRIPTION_INVALID",
      "La suscripcion push no es valida.",
      400
    );
  }

  const endpointHash = getPushSubscriptionEndpointHash(endpoint);
  const subscriptionId = randomUUID();

  await getDbPool().execute(
    `
      INSERT INTO push_subscriptions (
        subscription_id,
        user_id,
        endpoint_hash,
        endpoint,
        p256dh_key,
        auth_key,
        user_agent,
        created_at,
        last_seen_at,
        revoked_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3), NULL)
      ON DUPLICATE KEY UPDATE
        user_id = VALUES(user_id),
        endpoint = VALUES(endpoint),
        p256dh_key = VALUES(p256dh_key),
        auth_key = VALUES(auth_key),
        user_agent = VALUES(user_agent),
        last_seen_at = UTC_TIMESTAMP(3),
        revoked_at = NULL
    `,
    [
      subscriptionId,
      userId,
      endpointHash,
      endpoint,
      p256dhKey,
      authKey,
      normalizeUserAgent(userAgent)
    ]
  );

  return {
    subscriptionId,
    endpointHash
  };
}

export async function revokePushSubscription({ userId, endpoint }) {
  const endpointHash = getPushSubscriptionEndpointHash(endpoint);
  const [result] = await getDbPool().execute(
    `
      UPDATE push_subscriptions
      SET revoked_at = UTC_TIMESTAMP(3)
      WHERE user_id = ?
        AND endpoint_hash = ?
        AND revoked_at IS NULL
      LIMIT 1
    `,
    [userId, endpointHash]
  );

  return {
    revoked: Number(result?.affectedRows ?? 0) > 0
  };
}

export async function markPushSubscriptionRevokedByEndpointHash(endpointHash) {
  await getDbPool().execute(
    `
      UPDATE push_subscriptions
      SET revoked_at = UTC_TIMESTAMP(3)
      WHERE endpoint_hash = ?
        AND revoked_at IS NULL
      LIMIT 1
    `,
    [endpointHash]
  );
}

export async function listActivePushSubscriptionsForUserIds(userIds) {
  const recipients = uniqueUserIds(userIds);

  if (!recipients.length) {
    return [];
  }

  const placeholders = recipients.map(() => "?").join(", ");
  const [rows] = await getDbPool().execute(
    `
      SELECT
        user_id AS userId,
        endpoint_hash AS endpointHash,
        endpoint,
        p256dh_key AS p256dhKey,
        auth_key AS authKey
      FROM push_subscriptions
      WHERE user_id IN (${placeholders})
        AND revoked_at IS NULL
      ORDER BY last_seen_at DESC
      LIMIT 600
    `,
    recipients
  );

  return rows.map((row) => ({
    userId: row.userId,
    endpointHash: row.endpointHash,
    subscription: {
      endpoint: row.endpoint,
      keys: {
        p256dh: row.p256dhKey,
        auth: row.authKey
      }
    }
  }));
}
