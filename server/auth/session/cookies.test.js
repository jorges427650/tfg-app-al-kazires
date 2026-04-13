/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/session/cookies.test.js
 * Modulo principal: server/auth/session
 * Rol del fichero: Prueba automatizada del area sesion backend. Verifica contratos, utilidades o comportamiento critico del runtime actual.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/auth/session/cookies.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import test from "node:test";
import { readCookieValue } from "./cookies.js";

test("readCookieValue returns null when the cookie header is missing", () => {
  assert.equal(readCookieValue({ headers: {} }, "session"), null);
});

test("readCookieValue decodes a valid encoded cookie value", () => {
  assert.equal(
    readCookieValue({ headers: { cookie: "theme=dark; session=token%20value" } }, "session"),
    "token value"
  );
});

test("readCookieValue ignores malformed cookie values instead of throwing", () => {
  assert.equal(readCookieValue({ headers: { cookie: "session=%E0%A4%A" } }, "session"), null);
});
