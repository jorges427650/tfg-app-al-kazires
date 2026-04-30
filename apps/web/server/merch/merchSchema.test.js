/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/merch/merchSchema.test.js
 * Modulo principal: server/merch
 * Rol del fichero: Prueba automatizada del area merch backend. Verifica contratos, utilidades o comportamiento critico del runtime actual.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/merch/merchSchema.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import test from "node:test";
import { createMerchItemSchema } from "./merchSchema.js";

function createValidMerchPayload() {
  return {
    itemId: "sudadera-grupo-horizonte",
    name: "Sudadera del Grupo Horizonte",
    shortName: "Sudadera grupo",
    categoryLabel: "grupo",
    garmentType: "sudadera",
    priceCoins: 650,
    overview: "Sudadera base para reuniones y salidas.",
    description: "Descripcion larga del articulo.",
    materialAndCare: "Algodon y lavado suave.",
    specifications: [
      { label: "Uso", value: "Reuniones y campamentos" },
      { label: "Tejido", value: "Algodon con felpa" }
    ],
    sizes: ["S", "M", "L"],
    defaultSize: "M",
    colorVariants: [
      { colorId: "granate-grupo", label: "Granate grupo", swatch: "#6f2830" },
      { colorId: "arena-clara", label: "Arena clara", swatch: "#d8ccb6" }
    ],
    inventoryEntries: [
      { colorId: "granate-grupo", size: "M", quantity: 6 },
      { colorId: "arena-clara", size: "L", quantity: 3 }
    ],
    isPublished: true
  };
}

test("createMerchItemSchema accepts a coherent merch payload", () => {
  const payload = createMerchItemSchema.parse(createValidMerchPayload());

  assert.equal(payload.itemId, "sudadera-grupo-horizonte");
  assert.equal(payload.inventoryEntries.length, 2);
});

test("createMerchItemSchema accepts the preferred merch size catalog", () => {
  const preferredSizes = [
    "3/4 años",
    "5/6 años",
    "7/8 años",
    "9/10 años",
    "11/12 años",
    "XXS",
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "2XL",
    "3XL"
  ];
  const payload = createValidMerchPayload();
  payload.sizes = preferredSizes;
  payload.defaultSize = "3/4 años";
  payload.inventoryEntries = [{ colorId: "granate-grupo", size: "3/4 años", quantity: 2 }];

  const parsedPayload = createMerchItemSchema.parse(payload);

  assert.deepEqual(parsedPayload.sizes, preferredSizes);
  assert.equal(parsedPayload.defaultSize, "3/4 años");
});

test("createMerchItemSchema rejects inventory rows that reference an unknown color", () => {
  const invalidPayload = createValidMerchPayload();
  invalidPayload.inventoryEntries = [{ colorId: "missing-color", size: "M", quantity: 2 }];

  assert.throws(() => createMerchItemSchema.parse(invalidPayload), /stock debe existir en las variantes/i);
});
