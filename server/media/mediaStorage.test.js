/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/media/mediaStorage.test.js
 * Modulo principal: server/media
 * Rol del fichero: Prueba automatizada del area proyecto. Verifica contratos, utilidades o comportamiento critico del runtime actual.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/media/mediaStorage.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_MANAGED_IMAGE_BYTES,
  estimateDecodedImageBytes,
  isSupportedManagedImageBuffer
} from "./mediaStorage.js";

test("estimateDecodedImageBytes returns the decoded payload length", () => {
  const payload = Buffer.from("hola").toString("base64");
  assert.equal(estimateDecodedImageBytes(payload), 4);
});

test("isSupportedManagedImageBuffer accepts PNG, JPG and WEBP signatures", () => {
  const pngBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const jpgBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
  const webpBuffer = Buffer.from([
    0x52,
    0x49,
    0x46,
    0x46,
    0x24,
    0x00,
    0x00,
    0x00,
    0x57,
    0x45,
    0x42,
    0x50
  ]);

  assert.equal(isSupportedManagedImageBuffer("png", pngBuffer), true);
  assert.equal(isSupportedManagedImageBuffer("jpg", jpgBuffer), true);
  assert.equal(isSupportedManagedImageBuffer("webp", webpBuffer), true);
});

test("isSupportedManagedImageBuffer rejects payloads that do not match the declared type", () => {
  const pngBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(isSupportedManagedImageBuffer("jpg", pngBuffer), false);
});

test("the managed image size limit stays below the JSON request ceiling", () => {
  assert.ok(MAX_MANAGED_IMAGE_BYTES < 768 * 1024);
});
