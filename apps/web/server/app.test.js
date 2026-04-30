/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/app.test.js
 * Modulo principal: proyecto
 * Rol del fichero: Prueba automatizada del area proyecto. Verifica contratos, utilidades o comportamiento critico del runtime actual.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/app.js
 *
 * Puntos de entrada / bloques principales:
 * - GET content-type
 * - GET cache-control
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import { once } from "node:events";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { appConfig } from "./config/env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distIndexFile = path.resolve(__dirname, "../dist/index.html");
const distAssetsDir = path.resolve(__dirname, "../dist/assets");

async function startTestServer(configOverrides = {}) {
  const app = createApp({
    ...appConfig,
    ...configOverrides
  });
  const server = app.listen(0, "127.0.0.1");

  await once(server, "listening");

  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    async close() {
      server.close();
      await once(server, "close");
    }
  };
}

test("missing static assets return a 404 instead of the SPA document", { skip: !existsSync(distIndexFile) }, async () => {
  const server = await startTestServer();

  try {
    const response = await fetch(`${server.baseUrl}/assets/does-not-exist.js`, {
      headers: {
        Accept: "text/javascript, application/javascript, */*;q=0.1"
      }
    });
    const body = await response.text();

    assert.equal(response.status, 404);
    assert.match(response.headers.get("content-type") ?? "", /application\/json/i);
    assert.doesNotMatch(body, /<!doctype html>/i);
    assert.match(body, /"code":"NOT_FOUND"/);
  } finally {
    await server.close();
  }
});

test("document navigations still receive the SPA shell", { skip: !existsSync(distIndexFile) }, async () => {
  const server = await startTestServer();

  try {
    const response = await fetch(`${server.baseUrl}/perfil/ajustes`, {
      headers: {
        Accept: "text/html,application/xhtml+xml"
      }
    });
    const body = await response.text();

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /text\/html/i);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.match(body, /<!doctype html>/i);
  } finally {
    await server.close();
  }
});

test(
  "hashed build artifacts are cached as immutable while index is no-store",
  { skip: !existsSync(distIndexFile) || !existsSync(distAssetsDir) },
  async () => {
    const assetFileName = readdirSync(distAssetsDir).find((fileName) => /-[A-Za-z0-9_-]{8,}\.(?:css|js)$/i.test(fileName));

    assert.ok(assetFileName, "expected at least one hashed build artifact in dist/assets");

    const server = await startTestServer();

    try {
      const assetResponse = await fetch(`${server.baseUrl}/assets/${assetFileName}`);
      const indexResponse = await fetch(`${server.baseUrl}/index.html`);

      assert.equal(assetResponse.status, 200);
      assert.match(assetResponse.headers.get("cache-control") ?? "", /immutable/i);
      assert.match(assetResponse.headers.get("cache-control") ?? "", /max-age=31536000/i);
      assert.equal(indexResponse.status, 200);
      assert.equal(indexResponse.headers.get("cache-control"), "no-store");
    } finally {
      await server.close();
    }
  }
);

test("managed media falls back to the legacy storage directory when the primary file is missing", async () => {
  const tempDir = mkdtempSync(path.join(os.tmpdir(), "akz-media-fallback-"));
  const primaryMediaDir = path.join(tempDir, "primary");
  const fallbackMediaDir = path.join(tempDir, "legacy");
  const fallbackFilePath = path.join(fallbackMediaDir, "events", "covers", "fallback.webp");

  mkdirSync(primaryMediaDir, {
    recursive: true
  });
  mkdirSync(path.dirname(fallbackFilePath), {
    recursive: true
  });
  writeFileSync(fallbackFilePath, Buffer.from("RIFF____WEBP"));

  const server = await startTestServer({
    mediaStorageDir: primaryMediaDir,
    mediaFallbackStorageDir: fallbackMediaDir
  });

  try {
    const response = await fetch(`${server.baseUrl}/media/events/covers/fallback.webp`);
    const body = await response.arrayBuffer();

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /image\/webp/i);
    assert.ok(body.byteLength > 0);
  } finally {
    await server.close();
    rmSync(tempDir, {
      force: true,
      recursive: true
    });
  }
});

test("health check stays public and no-store", async () => {
  const server = await startTestServer();

  try {
    const response = await fetch(`${server.baseUrl}/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(body, { status: "ok" });
  } finally {
    await server.close();
  }
});

test("session hydration without a cookie returns a null session", async () => {
  const server = await startTestServer();

  try {
    const response = await fetch(`${server.baseUrl}/auth/session`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(body.ok, true);
    assert.equal(body.data?.session, null);
  } finally {
    await server.close();
  }
});

test("protected domain routes reject anonymous reads", async () => {
  const server = await startTestServer();

  try {
    for (const pathname of [
      "/api/events",
      "/api/merch/items",
      "/api/merch/orders",
      "/api/merch/admin/orders",
      "/api/profile/activity",
      "/api/wallet",
      "/auth/me/profile-media"
    ]) {
      const response = await fetch(`${server.baseUrl}${pathname}`);
      const body = await response.json();

      assert.equal(response.status, 401, `expected 401 for ${pathname}`);
      assert.equal(body.code, "AUTH_REQUIRED");
    }
  } finally {
    await server.close();
  }
});

test("auth mutations require the trusted SPA intent header", async () => {
  const server = await startTestServer();

  try {
    const response = await fetch(`${server.baseUrl}/auth/login/password`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({})
    });
    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.code, "REQUEST_INTENT_REQUIRED");
  } finally {
    await server.close();
  }
});
