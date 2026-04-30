/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/merch/merchOrderRepository.test.js
 * Modulo principal: server/merch
 * Rol del fichero: Prueba automatizada del area merch backend. Verifica helpers de normalizacion de pedidos para usuario y backoffice.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-26
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/merch/merchOrderRepository.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import test from "node:test";
import {
  assertSufficientMerchOrderCoins,
  buildMerchOrderLineRecords,
  mapMerchOrderRows,
  reserveMerchOrderInventoryEntries
} from "./merchOrderRepository.js";

test("buildMerchOrderLineRecords normalizes cart lines and totals coins", () => {
  const result = buildMerchOrderLineRecords([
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
    },
    {
      itemId: "panoleta-grupo-insignia",
      name: "Panoleta grupo",
      size: "Unica",
      priceCoins: 80,
      quantity: 1
    }
  ]);

  assert.equal(result.totalCoins, 320);
  assert.equal(result.totalQuantity, 3);
  assert.equal(result.records[0].lineTotalCoins, 240);
  assert.equal(result.records[1].colorId, "");
});

test("assertSufficientMerchOrderCoins rejects orders above the wallet balance", () => {
  assert.doesNotThrow(() =>
    assertSufficientMerchOrderCoins({
      coinBalance: 320,
      totalCoins: 320
    })
  );

  assert.throws(
    () =>
      assertSufficientMerchOrderCoins({
        coinBalance: 120,
        totalCoins: 320
      }),
    {
      code: "MERCH_ORDER_INSUFFICIENT_COINS",
      status: 409
    }
  );
});

test("reserveMerchOrderInventoryEntries reserves stock cumulatively per item variant", () => {
  const nextInventory = reserveMerchOrderInventoryEntries(
    [
      { colorId: "arena-suave", size: "M", length: "UNICA", quantity: 3 },
      { colorId: "arena-suave", size: "L", length: "UNICA", quantity: 1 }
    ],
    [
      {
        itemId: "camiseta-manada-brujula",
        itemName: "Camiseta Manada Brujula",
        colorId: "arena-suave",
        colorLabel: "Arena suave",
        size: "M",
        quantity: 2
      },
      {
        itemId: "camiseta-manada-brujula",
        itemName: "Camiseta Manada Brujula",
        colorId: "arena-suave",
        colorLabel: "Arena suave",
        size: "M",
        quantity: 1
      }
    ],
    {
      itemId: "camiseta-manada-brujula",
      name: "Camiseta Manada Brujula",
      colorVariants: [{ colorId: "arena-suave", label: "Arena suave" }],
      sizes: ["M", "L"],
      defaultLength: "UNICA"
    }
  );

  assert.deepEqual(nextInventory, [
    { colorId: "arena-suave", size: "L", length: "UNICA", quantity: 1 }
  ]);
});

test("reserveMerchOrderInventoryEntries rejects cumulative stock abuse", () => {
  assert.throws(
    () =>
      reserveMerchOrderInventoryEntries(
        [{ colorId: "arena-suave", size: "M", length: "UNICA", quantity: 2 }],
        [
          {
            itemId: "camiseta-manada-brujula",
            itemName: "Camiseta Manada Brujula",
            colorId: "arena-suave",
            colorLabel: "Arena suave",
            size: "M",
            quantity: 1
          },
          {
            itemId: "camiseta-manada-brujula",
            itemName: "Camiseta Manada Brujula",
            colorId: "arena-suave",
            colorLabel: "Arena suave",
            size: "M",
            quantity: 2
          }
        ],
        {
          itemId: "camiseta-manada-brujula",
          name: "Camiseta Manada Brujula",
          colorVariants: [{ colorId: "arena-suave", label: "Arena suave" }],
          sizes: ["M"],
          defaultLength: "UNICA"
        }
      ),
    {
      code: "MERCH_ORDER_STOCK_UNAVAILABLE",
      status: 409
    }
  );
});

test("mapMerchOrderRows groups joined rows and exposes dispute window metadata", () => {
  const [order] = mapMerchOrderRows(
    [
      {
        orderId: "7d1a99cb-1f13-4f85-b884-45f20ce2ddad",
        userId: "user-1",
        userFullName: "Rocio Scout",
        userEmail: "rocio@example.com",
        status: "entregado",
        totalCoins: 320,
        notes: "Entregar en reunion.",
        disputeReason: null,
        disputeOpenedAt: null,
        receivedAt: "2026-04-01T08:00:00.000Z",
        preparedAt: "2026-04-02T08:00:00.000Z",
        deliveredAt: "2026-04-03T08:00:00.000Z",
        createdAt: "2026-04-01T08:00:00.000Z",
        updatedAt: "2026-04-03T08:00:00.000Z",
        lineId: 10,
        itemId: "camiseta-manada-brujula",
        itemName: "Camiseta Manada Brujula",
        colorId: "arena-suave",
        colorLabel: "Arena suave",
        swatch: "#d8ccb6",
        size: "M",
        photoUrl: "/media/merch/items/camiseta.webp",
        unitPriceCoins: 120,
        quantity: 2
      },
      {
        orderId: "7d1a99cb-1f13-4f85-b884-45f20ce2ddad",
        userId: "user-1",
        userFullName: "Rocio Scout",
        userEmail: "rocio@example.com",
        status: "entregado",
        totalCoins: 320,
        notes: "Entregar en reunion.",
        disputeReason: null,
        disputeOpenedAt: null,
        receivedAt: "2026-04-01T08:00:00.000Z",
        preparedAt: "2026-04-02T08:00:00.000Z",
        deliveredAt: "2026-04-03T08:00:00.000Z",
        createdAt: "2026-04-01T08:00:00.000Z",
        updatedAt: "2026-04-03T08:00:00.000Z",
        lineId: 11,
        itemId: "panoleta-grupo-insignia",
        itemName: "Panoleta grupo",
        colorId: "",
        colorLabel: "",
        swatch: "",
        size: "Unica",
        photoUrl: "",
        unitPriceCoins: 80,
        quantity: 1
      }
    ],
    new Date("2026-04-10T08:00:00.000Z")
  );

  assert.equal(order.orderId, "7d1a99cb-1f13-4f85-b884-45f20ce2ddad");
  assert.equal(order.status, "entregado");
  assert.equal(order.statusLabel, "Entregado");
  assert.equal(order.totalQuantity, 3);
  assert.equal(order.lines.length, 2);
  assert.equal(order.canOpenDispute, true);
  assert.equal(order.disputeDeadlineAt, "2026-04-18T08:00:00.000Z");
});
