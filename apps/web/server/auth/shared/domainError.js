/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/shared/domainError.js
 * Modulo principal: server/auth/shared
 * Rol del fichero: Archivo de soporte del dominio proyecto. Participa en la implementacion actual de domain error.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - createDomainError()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export function createDomainError(code, message, status = 400) {
  const error = new Error(message);
  error.code = code;
  error.status = status;
  return error;
}
