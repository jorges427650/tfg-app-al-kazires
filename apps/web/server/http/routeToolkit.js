/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/http/routeToolkit.js
 * Modulo principal: server/http
 * Rol del fichero: Archivo de soporte del dominio composicion HTTP backend. Participa en la implementacion actual de route toolkit.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - sendJson()
 * - sendRouteError()
 * - createRouteHandler()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { ZodError } from "zod";
import { appConfig } from "../config/env.js";
import { isDomainError } from "../shared/domainError.js";

function getUnexpectedErrorMessage(error, fallbackMessage) {
  if (appConfig.isProduction || !(error instanceof Error)) {
    return fallbackMessage;
  }

  return error.message;
}

export function sendJson(res, { status = 200, message, data } = {}) {
  const payload = { ok: true };

  if (typeof message === "string" && message.length > 0) {
    payload.message = message;
  }

  if (data !== undefined) {
    payload.data = data;
  }

  res.status(status).json(payload);
}

export function sendRouteError(
  res,
  error,
  {
    fallbackCode,
    fallbackMessage,
    validationMessage = fallbackMessage,
    unexpectedStatus = 500,
    unexpectedMessage,
    logLabel
  }
) {
  if (error instanceof ZodError) {
    res.status(400).json({
      code: "VALIDATION_ERROR",
      message: validationMessage,
      fieldErrors: error.flatten().fieldErrors
    });
    return;
  }

  if (isDomainError(error)) {
    res.status(error.status ?? 400).json({
      code: error.code,
      message: error.message
    });
    return;
  }

  if (typeof logLabel === "string" && logLabel.length > 0) {
    console.error(`[${logLabel}]`, error);
  }

  const shouldHideUnexpectedMessage = error instanceof Error && "code" in error;

  res.status(unexpectedStatus).json({
    code: fallbackCode,
    message:
      typeof unexpectedMessage === "function"
        ? unexpectedMessage(error, fallbackMessage)
        : shouldHideUnexpectedMessage
          ? fallbackMessage
          : getUnexpectedErrorMessage(error, fallbackMessage)
  });
}

export function createRouteHandler(config, handler) {
  return async (req, res, next) => {
    try {
      await handler(req, res, next);
    } catch (error) {
      sendRouteError(res, error, config);
    }
  };
}
