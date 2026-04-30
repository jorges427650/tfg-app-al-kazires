/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/http/routeToolkit.test.js
 * Modulo principal: server/http
 * Rol del fichero: Prueba automatizada del area proyecto. Verifica contratos, utilidades o comportamiento critico del runtime actual.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-28
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/http/routeToolkit.js
 * - apps/web/server/shared/domainError.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import { test } from "node:test";
import { createDomainError } from "../shared/domainError.js";
import { sendRouteError } from "./routeToolkit.js";

function createMockResponse() {
  return {
    statusCode: null,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test("sendRouteError exposes branded domain errors", () => {
  const res = createMockResponse();
  const error = createDomainError("AUTH_FORBIDDEN", "No tienes permisos.", 403);

  sendRouteError(res, error, {
    fallbackCode: "ROUTE_ERROR",
    fallbackMessage: "No se pudo completar la solicitud."
  });

  assert.equal(res.statusCode, 403);
  assert.deepEqual(res.body, {
    code: "AUTH_FORBIDDEN",
    message: "No tienes permisos."
  });
});

test("sendRouteError hides coded infrastructure errors", () => {
  const res = createMockResponse();
  const error = new Error("Incorrect arguments to mysqld_stmt_execute");
  error.code = "ER_WRONG_ARGUMENTS";
  error.status = 400;

  sendRouteError(res, error, {
    fallbackCode: "ROUTE_ERROR",
    fallbackMessage: "No se pudo completar la solicitud."
  });

  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, {
    code: "ROUTE_ERROR",
    message: "No se pudo completar la solicitud."
  });
});
