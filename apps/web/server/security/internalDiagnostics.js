/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/security/internalDiagnostics.js
 * Modulo principal: server/security
 * Rol del fichero: Archivo de soporte del dominio seguridad backend. Participa en la implementacion actual de internal diagnostics.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - requireInternalDiagnosticsAccess()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { appConfig } from "../config/env.js";

const INTERNAL_HEALTH_HEADER = "x-internal-health-secret";

export function requireInternalDiagnosticsAccess(req, res, next) {
  if (!appConfig.isProduction) {
    next();
    return;
  }

  if (!appConfig.cronSecret || req.headers[INTERNAL_HEALTH_HEADER] !== appConfig.cronSecret) {
    res.status(404).json({
      code: "NOT_FOUND",
      message: "Not found."
    });
    return;
  }

  next();
}
