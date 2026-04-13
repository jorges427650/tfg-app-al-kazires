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
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distIndexFile = path.resolve(__dirname, "../dist/index.html");
const distAssetsDir = path.resolve(__dirname, "../dist/assets");

async function startTestServer() {
  const app = createApp();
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
