/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/http/registerErrorHandling.js
 * Modulo principal: server/http
 * Rol del fichero: Archivo de soporte del dominio composicion HTTP backend. Participa en la implementacion actual de register error handling.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - registerErrorHandling()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { appConfig } from "../config/env.js";
import { isDomainError } from "../shared/domainError.js";

export function registerErrorHandling(app) {
  app.use((req, res) => {
    res.status(404).json({
      code: "NOT_FOUND",
      message: "Not found."
    });
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    if (error?.type === "entity.parse.failed") {
      res.status(400).json({
        code: "INVALID_JSON_BODY",
        message: "El cuerpo JSON de la solicitud no es valido."
      });
      return;
    }

    const knownDomainError = isDomainError(error);
    const status = knownDomainError
      ? error.status ?? 400
      : appConfig.isProduction
        ? 500
        : error?.status ?? 500;

    if (!knownDomainError) {
      console.error("[http]", error);
    }

    res.status(status).json({
      code: knownDomainError ? error.code : "INTERNAL_SERVER_ERROR",
      message: knownDomainError
        ? error.message
        : appConfig.isProduction
          ? "No se pudo completar la solicitud."
          : error instanceof Error
            ? error.message
            : "No se pudo completar la solicitud."
    });
  });
}
