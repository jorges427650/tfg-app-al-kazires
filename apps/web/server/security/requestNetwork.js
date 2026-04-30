/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/security/requestNetwork.js
 * Modulo principal: server/security
 * Rol del fichero: Archivo de soporte del dominio seguridad backend. Participa en la implementacion actual de request network.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - getRequestIpAddress()
 * - getRequestNetworkKey()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
function normalizeIpAddress(value) {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value
    .split(",")[0]
    .trim();

  if (!normalized.length) {
    return null;
  }

  return normalized.slice(0, 64);
}

export function getRequestIpAddress(req) {
  return normalizeIpAddress(req.ip) ?? normalizeIpAddress(req.socket?.remoteAddress) ?? null;
}

export function getRequestNetworkKey(req) {
  return getRequestIpAddress(req) ?? "unknown";
}
