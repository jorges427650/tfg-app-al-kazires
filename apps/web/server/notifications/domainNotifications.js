/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/notifications/domainNotifications.js
 * Modulo principal: server/notifications
 * Rol del fichero: Fachada de eventos de dominio que convierte acciones de la app en notificaciones persistentes y push.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-27
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/notifications/notificationRepository.js
 * - apps/web/server/notifications/notificationPushService.js
 *
 * Puntos de entrada / bloques principales:
 * - notifyEventAttendancePinOpened()
 * - notifyMerchOrderCreated()
 * - notifyMerchOrderStatusChanged()
 * - notifyAdminUserCreated()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import {
  buildNotificationDedupeKey,
  listAdminRecipientUserIds,
  listEventRecipientUserIds,
  listMerchStaffRecipientUserIds,
  safeCreateNotificationsForRecipients
} from "./notificationRepository.js";
import { safeDispatchPushForNotifications } from "./notificationPushService.js";

const ORDER_STATUS_LABELS = {
  recibido: "recibido",
  preparado: "preparado",
  entregado: "entregado"
};

function normalizeText(value, fallback = "") {
  const normalizedValue = String(value ?? "").trim();
  return normalizedValue || fallback;
}

function getOrderShortId(orderId) {
  return normalizeText(orderId).slice(0, 8).toUpperCase();
}

async function createAndPushNotifications(options) {
  const createdNotifications = await safeCreateNotificationsForRecipients(options);
  await safeDispatchPushForNotifications(createdNotifications);
  return createdNotifications;
}

async function safelyRunNotification(label, runner) {
  try {
    return await runner();
  } catch (error) {
    console.error(`[notifications:${label}] failed`, error);
    return [];
  }
}

export async function notifyEventAttendancePinOpened({ eventRow, pinVersion }) {
  return safelyRunNotification("event-pin-opened", async () => {
    const recipientUserIds = await listEventRecipientUserIds({ eventRow });
    const eventTitle = normalizeText(eventRow?.title, "una reunion");

    return createAndPushNotifications({
      recipientUserIds,
      type: "EVENT_ATTENDANCE_PIN_OPENED",
      title: "PIN de asistencia abierto",
      body: `Ya puedes confirmar asistencia en ${eventTitle}.`,
      targetPath: `/eventos/${eventRow?.eventId}`,
      metadata: {
        eventId: eventRow?.eventId,
        pinVersion
      },
      dedupeKey: buildNotificationDedupeKey("event-pin-opened", eventRow?.eventId, pinVersion)
    });
  });
}

export async function notifyMerchOrderCreated(order) {
  return safelyRunNotification("merch-order-created", async () => {
    if (!order?.orderId || !order?.userId) {
      return [];
    }

    const orderShortId = getOrderShortId(order.orderId);
    const staffRecipientUserIds = await listMerchStaffRecipientUserIds({
      excludeUserId: order.userId
    });
    const userNotifications = await createAndPushNotifications({
      recipientUserIds: [order.userId],
      type: "MERCH_ORDER_CREATED_USER",
      title: "Pedido recibido",
      body: `Tu pedido ${orderShortId} esta en cola de preparacion.`,
      targetPath: "/tienda/pedidos",
      metadata: {
        orderId: order.orderId
      },
      dedupeKey: buildNotificationDedupeKey("merch-order-created-user", order.orderId)
    });
    const staffNotifications = await createAndPushNotifications({
      recipientUserIds: staffRecipientUserIds,
      type: "MERCH_ORDER_CREATED_STAFF",
      title: "Nuevo pedido de tienda",
      body: `${normalizeText(order.user?.fullName, "Un scouter")} ha realizado el pedido ${orderShortId}.`,
      targetPath: "/panel/merch",
      metadata: {
        orderId: order.orderId,
        userId: order.userId
      },
      dedupeKey: buildNotificationDedupeKey("merch-order-created-staff", order.orderId)
    });

    return [...userNotifications, ...staffNotifications];
  });
}

export async function notifyMerchOrderStatusChanged(order) {
  return safelyRunNotification("merch-order-status", async () => {
    if (!order?.orderId || !order?.userId) {
      return [];
    }

    const statusLabel = ORDER_STATUS_LABELS[order.status] ?? order.statusLabel ?? "actualizado";

    return createAndPushNotifications({
      recipientUserIds: [order.userId],
      type: "MERCH_ORDER_STATUS_CHANGED",
      title: "Pedido actualizado",
      body: `Tu pedido ${getOrderShortId(order.orderId)} ahora esta ${statusLabel}.`,
      targetPath: "/tienda/pedidos",
      metadata: {
        orderId: order.orderId,
        status: order.status
      },
      dedupeKey: buildNotificationDedupeKey("merch-order-status", order.orderId, order.status)
    });
  });
}

export async function notifyMerchOrderDisputeOpened(order) {
  return safelyRunNotification("merch-order-dispute", async () => {
    if (!order?.orderId || !order?.userId) {
      return [];
    }

    const recipientUserIds = await listMerchStaffRecipientUserIds();

    return createAndPushNotifications({
      recipientUserIds,
      type: "MERCH_ORDER_DISPUTE_OPENED",
      title: "Disputa de pedido abierta",
      body: `${normalizeText(order.user?.fullName, "Un scouter")} ha abierto disputa o devolucion en ${getOrderShortId(order.orderId)}.`,
      targetPath: "/panel/merch",
      metadata: {
        orderId: order.orderId,
        userId: order.userId
      },
      dedupeKey: buildNotificationDedupeKey("merch-order-dispute", order.orderId)
    });
  });
}

export async function notifyAdminUserCreated({ userId, fullName, email, actorUserId = null } = {}) {
  return safelyRunNotification("admin-user-created", async () => {
    if (!userId) {
      return [];
    }

    const recipientUserIds = await listAdminRecipientUserIds({
      excludeUserId: actorUserId
    });

    return createAndPushNotifications({
      recipientUserIds,
      type: "ADMIN_USER_APPROVED",
      title: "Nuevo usuario",
      body: `${normalizeText(fullName, email)} se ha incorporado al directorio.`,
      targetPath: "/panel/admin/usuarios",
      metadata: {
        userId,
        email
      },
      dedupeKey: buildNotificationDedupeKey("admin-user-created", userId)
    });
  });
}

export async function notifyAdminUserDeleted({ userId, fullName, email, actorUserId = null } = {}) {
  return safelyRunNotification("admin-user-deleted", async () => {
    if (!userId) {
      return [];
    }

    const recipientUserIds = await listAdminRecipientUserIds({
      excludeUserId: actorUserId
    });

    return createAndPushNotifications({
      recipientUserIds,
      type: "ADMIN_USER_DELETED",
      title: "Usuario eliminado",
      body: `${normalizeText(fullName, email)} ha salido del directorio interno.`,
      targetPath: "/panel/admin/usuarios",
      metadata: {
        userId,
        email
      },
      dedupeKey: buildNotificationDedupeKey("admin-user-deleted", userId)
    });
  });
}
