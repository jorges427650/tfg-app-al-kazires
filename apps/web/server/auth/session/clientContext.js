/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/session/clientContext.js
 * Modulo principal: server/auth/session
 * Rol del fichero: Archivo de soporte del dominio sesion backend. Participa en la implementacion actual de client context.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/security/requestNetwork.js
 *
 * Puntos de entrada / bloques principales:
 * - GET user-agent
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { getRequestIpAddress } from "../../security/requestNetwork.js";

function normalizeContextValue(value, maxLength) {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();

  if (!normalized.length) {
    return null;
  }

  return normalized.slice(0, maxLength);
}

export function getSessionClientContext(req) {
  return {
    userAgent: normalizeContextValue(req.get("user-agent"), 255),
    ipAddress: normalizeContextValue(getRequestIpAddress(req), 64)
  };
}
