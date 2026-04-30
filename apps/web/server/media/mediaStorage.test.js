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
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_MANAGED_IMAGE_BYTES,
  deleteManagedMediaFile,
  estimateDecodedImageBytes,
  findManagedMediaFilePath,
  isSupportedManagedImageBuffer,
  storeImageDataUrl
} from "./mediaStorage.js";

const TINY_PNG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=";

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

test("findManagedMediaFilePath falls back to the legacy storage directory when needed", async () => {
  const tempRootDir = mkdtempSync(path.join(tmpdir(), "akz-media-storage-"));
  const primaryStorageDir = path.join(tempRootDir, "primary");
  const fallbackStorageDir = path.join(tempRootDir, "fallback");
  const fallbackFilePath = path.join(fallbackStorageDir, "events", "covers", "legacy.webp");

  try {
    mkdirSync(path.dirname(fallbackFilePath), { recursive: true });
    writeFileSync(fallbackFilePath, Buffer.from("legacy"));

    const resolvedPath = await findManagedMediaFilePath("/media/events/covers/legacy.webp", {
      storageDir: primaryStorageDir,
      fallbackStorageDir
    });

    assert.equal(resolvedPath, fallbackFilePath);
  } finally {
    rmSync(tempRootDir, { recursive: true, force: true });
  }
});

test("storeImageDataUrl can write to a deterministic managed media slot", async () => {
  const storedReferences = [];

  try {
    const firstReference = await storeImageDataUrl({
      dataUrl: TINY_PNG_DATA_URL,
      category: "tests/slots",
      fileNameBase: "user-123"
    });
    storedReferences.push(firstReference);

    const secondReference = await storeImageDataUrl({
      dataUrl: TINY_PNG_DATA_URL,
      category: "tests/slots",
      fileNameBase: "user-123"
    });
    storedReferences.push(secondReference);

    assert.equal(firstReference, "/media/tests/slots/user-123.png");
    assert.equal(secondReference, firstReference);
    assert.ok(await findManagedMediaFilePath(firstReference));
  } finally {
    await Promise.all(storedReferences.map((reference) => deleteManagedMediaFile(reference)));
    await deleteManagedMediaFile("/media/tests/slots/user-123.png");
  }
});
