/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/shared/domainError.js
 * Modulo principal: server/shared
 * Rol del fichero: Archivo de soporte transversal del backend. Centraliza la
 * construccion de errores de dominio reutilizables por varios modulos.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-17
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - createDomainError()
 * - isDomainError()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
const DOMAIN_ERROR_BRAND = Symbol.for("akz.domainError");

export function createDomainError(code, message, status = 400) {
  const error = new Error(message);
  error.name = "DomainError";
  error.code = code;
  error.status = status;
  error[DOMAIN_ERROR_BRAND] = true;
  return error;
}

export function isDomainError(error) {
  return Boolean(error && typeof error === "object" && error[DOMAIN_ERROR_BRAND] === true);
}
