/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/notifications/notificationPushService.js
 * Modulo principal: server/notifications
 * Rol del fichero: Adaptador Web Push para entregar notificaciones del backend a dispositivos suscritos.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-27
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 * - apps/web/server/notifications/notificationRepository.js
 *
 * Puntos de entrada / bloques principales:
 * - getPushPublicConfig()
 * - dispatchPushForNotifications()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import webpush from "web-push";
import { appConfig, databaseConfig, pushConfig } from "../config/env.js";
import { getDbPool } from "../db/pool.js";
import {
  listActivePushSubscriptionsForUserIds,
  markPushSubscriptionRevokedByEndpointHash
} from "./notificationRepository.js";

const PUSH_CONFIG_KEYS = {
  subject: "vapid_subject",
  publicKey: "vapid_public_key",
  privateKey: "vapid_private_key"
};

let webPushConfiguredKey = null;
let resolvedPushConfigPromise = null;

function isUsablePushConfig(config) {
  return Boolean(config?.subject && config?.publicKey && config?.privateKey);
}

function getConfiguredEnvPushConfig() {
  if (!pushConfig.configured) {
    return null;
  }

  return {
    configured: true,
    source: "env",
    subject: pushConfig.subject,
    publicKey: pushConfig.publicKey,
    privateKey: pushConfig.privateKey
  };
}

async function loadStoredPushConfig() {
  if (!databaseConfig.configured) {
    return {
      configured: false,
      source: "none",
      subject: "",
      publicKey: "",
      privateKey: ""
    };
  }

  const pool = getDbPool();
  const subject = pushConfig.subject || appConfig.appUrl;
  const generatedKeys = webpush.generateVAPIDKeys();
  const defaults = {
    [PUSH_CONFIG_KEYS.subject]: subject,
    [PUSH_CONFIG_KEYS.publicKey]: generatedKeys.publicKey,
    [PUSH_CONFIG_KEYS.privateKey]: generatedKeys.privateKey
  };

  for (const [configKey, configValue] of Object.entries(defaults)) {
    await pool.execute(
      `
        INSERT IGNORE INTO notification_push_config (
          config_key,
          config_value,
          created_at,
          updated_at
        ) VALUES (?, ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))
      `,
      [configKey, configValue]
    );
  }

  const [rows] = await pool.execute(
    `
      SELECT
        config_key AS configKey,
        config_value AS configValue
      FROM notification_push_config
      WHERE config_key IN (?, ?, ?)
    `,
    [
      PUSH_CONFIG_KEYS.subject,
      PUSH_CONFIG_KEYS.publicKey,
      PUSH_CONFIG_KEYS.privateKey
    ]
  );
  const values = new Map(rows.map((row) => [row.configKey, row.configValue]));
  const storedConfig = {
    configured: true,
    source: "database",
    subject: values.get(PUSH_CONFIG_KEYS.subject) ?? "",
    publicKey: values.get(PUSH_CONFIG_KEYS.publicKey) ?? "",
    privateKey: values.get(PUSH_CONFIG_KEYS.privateKey) ?? ""
  };

  return {
    ...storedConfig,
    configured: isUsablePushConfig(storedConfig)
  };
}

async function resolveEffectivePushConfig() {
  const envPushConfig = getConfiguredEnvPushConfig();

  if (envPushConfig) {
    return envPushConfig;
  }

  resolvedPushConfigPromise ??= loadStoredPushConfig().catch((error) => {
    resolvedPushConfigPromise = null;
    console.error("[notifications-push] config bootstrap failed", error);
    return {
      configured: false,
      source: "error",
      subject: "",
      publicKey: "",
      privateKey: ""
    };
  });

  return resolvedPushConfigPromise;
}

async function configureWebPush() {
  const effectivePushConfig = await resolveEffectivePushConfig();

  if (!effectivePushConfig.configured) {
    return effectivePushConfig;
  }

  const nextConfiguredKey = `${effectivePushConfig.subject}:${effectivePushConfig.publicKey}`;

  if (webPushConfiguredKey !== nextConfiguredKey) {
    webpush.setVapidDetails(
      effectivePushConfig.subject,
      effectivePushConfig.publicKey,
      effectivePushConfig.privateKey
    );
    webPushConfiguredKey = nextConfiguredKey;
  }

  return effectivePushConfig;
}

function shouldRevokeSubscription(error) {
  return Number(error?.statusCode) === 404 || Number(error?.statusCode) === 410;
}

function groupNotificationsByRecipient(notifications) {
  const notificationsByRecipient = new Map();

  for (const notification of Array.isArray(notifications) ? notifications : []) {
    if (!notification?.recipientUserId) {
      continue;
    }

    const currentItems = notificationsByRecipient.get(notification.recipientUserId) ?? [];
    currentItems.push(notification);
    notificationsByRecipient.set(notification.recipientUserId, currentItems);
  }

  return notificationsByRecipient;
}

function buildPushPayload(notification) {
  return JSON.stringify({
    notificationId: notification.notificationId,
    type: notification.type,
    title: notification.title,
    body: notification.body,
    targetPath: notification.targetPath || "/",
    createdAt: notification.createdAt ?? new Date().toISOString()
  });
}

export async function getPushPublicConfig() {
  const effectivePushConfig = await resolveEffectivePushConfig();

  return {
    enabled: effectivePushConfig.configured,
    publicKey: effectivePushConfig.configured ? effectivePushConfig.publicKey : "",
    source: effectivePushConfig.source
  };
}

export async function dispatchPushForNotifications(notifications) {
  const effectivePushConfig = await configureWebPush();

  if (!effectivePushConfig.configured || !Array.isArray(notifications) || !notifications.length) {
    return {
      attempted: 0,
      sent: 0
    };
  }

  const notificationsByRecipient = groupNotificationsByRecipient(notifications);
  const subscriptions = await listActivePushSubscriptionsForUserIds([
    ...notificationsByRecipient.keys()
  ]);
  let attempted = 0;
  let sent = 0;

  for (const row of subscriptions) {
    const recipientNotifications = notificationsByRecipient.get(row.userId) ?? [];

    for (const notification of recipientNotifications) {
      attempted += 1;

      try {
        await webpush.sendNotification(row.subscription, buildPushPayload(notification));
        sent += 1;
      } catch (error) {
        if (shouldRevokeSubscription(error)) {
          await markPushSubscriptionRevokedByEndpointHash(row.endpointHash);
          continue;
        }

        console.error("[notifications-push] delivery failed", {
          statusCode: error?.statusCode,
          body: error?.body,
          message: error instanceof Error ? error.message : String(error)
        });
      }
    }
  }

  return {
    attempted,
    sent
  };
}

export async function safeDispatchPushForNotifications(notifications) {
  try {
    return await dispatchPushForNotifications(notifications);
  } catch (error) {
    console.error("[notifications-push] dispatch failed", error);
    return {
      attempted: 0,
      sent: 0
    };
  }
}
