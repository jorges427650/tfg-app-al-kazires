/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/notifications/notificationSchedulerService.js
 * Modulo principal: server/notifications
 * Rol del fichero: Scheduler ligero de notificaciones temporales, empezando por recordatorios de reunion a 24 horas.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-27
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 * - apps/web/server/notifications/notificationRepository.js
 * - apps/web/server/notifications/notificationPushService.js
 *
 * Puntos de entrada / bloques principales:
 * - runNotificationSchedulerOnce()
 * - startNotificationSchedulerService()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { appConfig, databaseConfig } from "../config/env.js";
import {
  buildNotificationDedupeKey,
  createNotificationsForRecipients,
  listEventReminderTargets
} from "./notificationRepository.js";
import { safeDispatchPushForNotifications } from "./notificationPushService.js";

let schedulerRunning = false;

function formatEventStartDate(startsAt) {
  if (!startsAt) {
    return "manana";
  }

  const date = new Date(startsAt);

  if (Number.isNaN(date.getTime())) {
    return "manana";
  }

  return new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

export async function runNotificationSchedulerOnce({ now = new Date() } = {}) {
  if (schedulerRunning) {
    return {
      skipped: true,
      createdCount: 0
    };
  }

  schedulerRunning = true;

  try {
    const targets = await listEventReminderTargets({ now });
    const createdNotifications = [];

    for (const target of targets) {
      const eventTitle = target.event.title || "la reunion";
      const notifications = await createNotificationsForRecipients({
        recipientUserIds: target.recipientUserIds,
        type: "EVENT_REMINDER_24H",
        title: "Recuerda la reunion de manana",
        body: `${eventTitle} empieza ${formatEventStartDate(target.event.startsAt)}.`,
        targetPath: `/eventos/${target.event.eventId}`,
        metadata: {
          eventId: target.event.eventId,
          startsAt: target.event.startsAt
        },
        dedupeKey: buildNotificationDedupeKey("event-reminder-24h", target.event.eventId)
      });

      createdNotifications.push(...notifications);
    }

    await safeDispatchPushForNotifications(createdNotifications);

    return {
      skipped: false,
      createdCount: createdNotifications.length
    };
  } catch (error) {
    console.error("[notifications-scheduler] run failed", error);
    return {
      skipped: false,
      createdCount: 0,
      error
    };
  } finally {
    schedulerRunning = false;
  }
}

export function startNotificationSchedulerService() {
  if (!databaseConfig.configured) {
    return () => {};
  }

  let startupTimer = null;
  let intervalTimer = null;
  let stopped = false;

  const run = () => {
    if (stopped) {
      return;
    }

    void runNotificationSchedulerOnce();
  };

  startupTimer = setTimeout(run, appConfig.notificationReminderStartupDelayMs);
  startupTimer.unref?.();

  intervalTimer = setInterval(run, appConfig.notificationReminderIntervalMs);
  intervalTimer.unref?.();

  return () => {
    stopped = true;

    if (startupTimer) {
      clearTimeout(startupTimer);
      startupTimer = null;
    }

    if (intervalTimer) {
      clearInterval(intervalTimer);
      intervalTimer = null;
    }
  };
}
