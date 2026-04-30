/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/notifications/notificationRepository.test.js
 * Modulo principal: server/notifications
 * Rol del fichero: Tests unitarios de helpers puros del repositorio de notificaciones.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-27
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/notifications/notificationRepository.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildNotificationDedupeKey,
  getPushSubscriptionEndpointHash,
  isValidPushSubscriptionEndpoint,
  mapNotificationRow
} from "./notificationRepository.js";

test("buildNotificationDedupeKey normalizes parts and keeps the storage limit", () => {
  const key = buildNotificationDedupeKey(" event ", "", "abc", "x".repeat(220));

  assert.equal(key.startsWith("event:abc:"), true);
  assert.equal(key.length <= 190, true);
});

test("getPushSubscriptionEndpointHash creates a deterministic opaque endpoint key", () => {
  const endpoint = "https://push.example/subscription/123";
  const firstHash = getPushSubscriptionEndpointHash(endpoint);
  const secondHash = getPushSubscriptionEndpointHash(endpoint);

  assert.equal(firstHash, secondHash);
  assert.equal(firstHash.length, 64);
  assert.notEqual(firstHash, endpoint);
});

test("isValidPushSubscriptionEndpoint accepts public HTTPS push endpoints only", () => {
  assert.equal(
    isValidPushSubscriptionEndpoint("https://updates.push.services.mozilla.com/wpush/v2/abc"),
    true
  );
  assert.equal(isValidPushSubscriptionEndpoint("http://updates.push.services.mozilla.com/abc"), false);
  assert.equal(isValidPushSubscriptionEndpoint("https://localhost/push"), false);
  assert.equal(isValidPushSubscriptionEndpoint("https://127.0.0.1/push"), false);
  assert.equal(isValidPushSubscriptionEndpoint("https://192.168.1.10/push"), false);
  assert.equal(isValidPushSubscriptionEndpoint("https://[::1]/push"), false);
  assert.equal(isValidPushSubscriptionEndpoint("https://[2606:4700:4700::1111]/push"), false);
  assert.equal(isValidPushSubscriptionEndpoint("https://user:pass@push.example/push"), false);
});

test("mapNotificationRow parses metadata defensively and normalizes dates", () => {
  const item = mapNotificationRow({
    notificationId: "notification-1",
    recipientUserId: "user-1",
    type: "MERCH_ORDER_STATUS_CHANGED",
    title: "Pedido actualizado",
    body: "Tu pedido esta preparado.",
    targetPath: "/tienda/pedidos",
    metadataJson: "{\"orderId\":\"order-1\"}",
    dedupeKey: "merch-order-status:order-1:preparado",
    readAt: null,
    createdAt: new Date("2026-04-27T10:00:00.000Z")
  });

  assert.deepEqual(item.metadata, { orderId: "order-1" });
  assert.equal(item.createdAt, "2026-04-27T10:00:00.000Z");
  assert.equal(item.readAt, null);
});
