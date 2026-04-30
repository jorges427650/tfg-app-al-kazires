/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/security/noStore.js
 * Modulo principal: server/security
 * Rol del fichero: Archivo de soporte del dominio seguridad backend. Participa en la implementacion actual de no store.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - setNoStoreHeaders()
 * - applyNoStoreHeaders()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export function setNoStoreHeaders(res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");
}

export function applyNoStoreHeaders(_req, res, next) {
  setNoStoreHeaders(res);
  next();
}
