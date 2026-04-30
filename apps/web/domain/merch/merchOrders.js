/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/domain/merch/merchOrders.js
 * Modulo principal: domain/merch
 * Rol del fichero: Modelo compartido de pedidos de tienda. Define estados, ventanas de disputa/devolucion y helpers de presentacion operacional.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-26
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - MERCH_ORDER_STATUSES
 * - normalizeMerchOrderStatus()
 * - canOpenMerchOrderDispute()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export const MERCH_ORDER_STATUSES = ["recibido", "preparado", "entregado"];
export const MERCH_ORDER_STATUS_LABELS = {
  recibido: "Recibido",
  preparado: "Preparado",
  entregado: "Entregado"
};
export const MERCH_ORDER_DISPUTE_WINDOW_DAYS = 15;

const MERCH_ORDER_STATUS_TIMESTAMP_FIELDS = {
  recibido: "receivedAt",
  preparado: "preparedAt",
  entregado: "deliveredAt"
};

function parseDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function addDays(date, days) {
  const nextDate = new Date(date.getTime());
  nextDate.setUTCDate(nextDate.getUTCDate() + days);
  return nextDate;
}

export function isMerchOrderStatus(value) {
  return MERCH_ORDER_STATUSES.includes(value);
}

export function normalizeMerchOrderStatus(value, fallbackStatus = "recibido") {
  return isMerchOrderStatus(value) ? value : fallbackStatus;
}

export function getMerchOrderStatusTimestampField(status) {
  return MERCH_ORDER_STATUS_TIMESTAMP_FIELDS[normalizeMerchOrderStatus(status)] ?? "receivedAt";
}

export function getMerchOrderDisputeDeadline(order) {
  if (normalizeMerchOrderStatus(order?.status) !== "entregado") {
    return null;
  }

  const deliveredAt = parseDate(order?.deliveredAt);

  if (!deliveredAt) {
    return null;
  }

  return addDays(deliveredAt, MERCH_ORDER_DISPUTE_WINDOW_DAYS);
}

export function canOpenMerchOrderDispute(order, now = new Date()) {
  if (order?.disputeOpenedAt) {
    return {
      allowed: false,
      reason: "already-open",
      deadline: getMerchOrderDisputeDeadline(order)
    };
  }

  const deadline = getMerchOrderDisputeDeadline(order);

  if (!deadline) {
    return {
      allowed: false,
      reason: "not-delivered",
      deadline: null
    };
  }

  const currentDate = parseDate(now);

  if (!currentDate || currentDate > deadline) {
    return {
      allowed: false,
      reason: "expired",
      deadline
    };
  }

  return {
    allowed: true,
    reason: "available",
    deadline
  };
}
