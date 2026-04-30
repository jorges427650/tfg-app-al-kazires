/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/authorization/roleAccess.test.js
 * Modulo principal: server/auth/authorization
 * Rol del fichero: Prueba automatizada de las capacidades compartidas de acceso por rol.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-19
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/access/roleAccess.js
 *
 * Puntos de entrada / bloques principales:
 * - canUseEventManagerActions()
 * - canUseEventCreatorActions()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import test from "node:test";
import {
  canUseEventCreatorActions,
  canUseEventManagerActions
} from "../../../domain/access/roleAccess.js";

test("event manager actions are available to admin and group coordinators only in their real view", () => {
  assert.equal(canUseEventManagerActions(["ADMIN"]), true);
  assert.equal(canUseEventManagerActions(["COORD_GRUPO"]), true);
  assert.equal(canUseEventManagerActions(["COORD_SECCION"]), false);
  assert.equal(canUseEventManagerActions(["ADMIN"], { isViewingAsUser: true }), false);
});

test("event creator actions keep section coordinators able to create but respect view-as-user", () => {
  assert.equal(canUseEventCreatorActions(["COORD_SECCION"]), true);
  assert.equal(canUseEventCreatorActions(["SCOUTER"]), false);
  assert.equal(canUseEventCreatorActions(["COORD_GRUPO"], { isViewingAsUser: true }), false);
});
