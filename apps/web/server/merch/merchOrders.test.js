/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/merch/merchOrders.test.js
 * Modulo principal: server/merch
 * Rol del fichero: Prueba automatizada del area merch backend. Verifica el contrato de pedidos, estados y ventana de disputa/devolucion.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-26
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/merch/merchOrders.js
 * - apps/web/server/merch/merchSchema.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import test from "node:test";
import {
  MERCH_ORDER_DISPUTE_WINDOW_DAYS,
  canOpenMerchOrderDispute,
  getMerchOrderStatusTimestampField,
  normalizeMerchOrderStatus
} from "../../domain/merch/merchOrders.js";
import {
  createMerchOrderDisputeSchema,
  createMerchOrderSchema,
  updateMerchOrderStatusSchema
} from "./merchSchema.js";

function createValidOrderPayload() {
  return {
    lines: [
      {
        itemId: "camiseta-manada-brujula",
        name: "Camiseta Manada Brujula",
        colorId: "arena-suave",
        colorLabel: "Arena suave",
        swatch: "#d8ccb6",
        size: "M",
        photoUrl: "/media/merch/items/camiseta.webp",
        priceCoins: 120,
        quantity: 2
      }
    ],
    notes: "Entregar en reunion de viernes."
  };
}

test("createMerchOrderSchema accepts cart lines for a merch order request", () => {
  const payload = createMerchOrderSchema.parse(createValidOrderPayload());

  assert.equal(payload.lines.length, 1);
  assert.equal(payload.lines[0].itemId, "camiseta-manada-brujula");
  assert.equal(payload.lines[0].quantity, 2);
  assert.equal(payload.notes, "Entregar en reunion de viernes.");
});

test("createMerchOrderSchema rejects empty order requests", () => {
  assert.throws(
    () => createMerchOrderSchema.parse({ lines: [] }),
    /pedido debe incluir al menos una prenda/i
  );
});

test("updateMerchOrderStatusSchema only accepts the three managed order states", () => {
  assert.deepEqual(updateMerchOrderStatusSchema.parse({ status: "preparado" }), {
    status: "preparado"
  });

  assert.throws(
    () => updateMerchOrderStatusSchema.parse({ status: "enviado" }),
    /estado del pedido/i
  );
});

test("merch order status helpers normalize states and resolve timestamp fields", () => {
  assert.equal(normalizeMerchOrderStatus("preparado"), "preparado");
  assert.equal(normalizeMerchOrderStatus("desconocido"), "recibido");
  assert.equal(getMerchOrderStatusTimestampField("recibido"), "receivedAt");
  assert.equal(getMerchOrderStatusTimestampField("preparado"), "preparedAt");
  assert.equal(getMerchOrderStatusTimestampField("entregado"), "deliveredAt");
});

test("canOpenMerchOrderDispute allows disputes during the 15 day return window", () => {
  const result = canOpenMerchOrderDispute(
    {
      status: "entregado",
      deliveredAt: "2026-04-01T10:00:00.000Z"
    },
    new Date("2026-04-16T09:59:59.000Z")
  );

  assert.equal(MERCH_ORDER_DISPUTE_WINDOW_DAYS, 15);
  assert.equal(result.allowed, true);
  assert.equal(result.deadline?.toISOString(), "2026-04-16T10:00:00.000Z");
});

test("canOpenMerchOrderDispute closes disputes after the 15 day return window", () => {
  const result = canOpenMerchOrderDispute(
    {
      status: "entregado",
      deliveredAt: "2026-04-01T10:00:00.000Z"
    },
    new Date("2026-04-17T10:00:00.000Z")
  );

  assert.equal(result.allowed, false);
  assert.equal(result.reason, "expired");
});

test("canOpenMerchOrderDispute requires an delivered order and a reason", () => {
  assert.equal(
    canOpenMerchOrderDispute(
      {
        status: "preparado",
        deliveredAt: null
      },
      new Date("2026-04-02T10:00:00.000Z")
    ).reason,
    "not-delivered"
  );

  assert.equal(
    createMerchOrderDisputeSchema.parse({ reason: "La talla no corresponde con la solicitada." })
      .reason,
    "La talla no corresponde con la solicitada."
  );

  assert.throws(
    () => createMerchOrderDisputeSchema.parse({ reason: "" }),
    /motivo de la disputa/i
  );
});
