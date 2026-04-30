/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/security/requestOrigin.js
 * Modulo principal: server/security
 * Rol del fichero: Archivo de soporte del dominio seguridad backend. Participa en la implementacion actual de request origin.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - requireTrustedOrigin()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { appConfig } from "../config/env.js";

const MUTATION_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const TRUSTED_MUTATION_HEADER = "x-akz-request";
const TRUSTED_MUTATION_HEADER_VALUE = "spa";
const localOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173"
];

function safeResolveOrigin(value) {
  if (!value || typeof value !== "string") {
    return null;
  }

  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

function buildAllowedOrigins() {
  const allowedOrigins = new Set();
  const appOrigin = safeResolveOrigin(appConfig.appUrl);

  if (appOrigin) {
    allowedOrigins.add(appOrigin);
  }

  if (!appConfig.isProduction) {
    for (const localOrigin of localOrigins) {
      allowedOrigins.add(localOrigin);
    }
  }

  return allowedOrigins;
}

function extractRequestOrigin(req) {
  const originHeader = safeResolveOrigin(req.headers.origin);

  if (originHeader) {
    return originHeader;
  }

  return safeResolveOrigin(req.headers.referer);
}

function hasTrustedMutationHeader(req) {
  return req.headers[TRUSTED_MUTATION_HEADER] === TRUSTED_MUTATION_HEADER_VALUE;
}

function hasTrustedFetchMetadata(req) {
  const fetchSite = req.headers["sec-fetch-site"];

  if (typeof fetchSite !== "string" || !fetchSite.length) {
    return true;
  }

  return ["same-origin", "same-site", "none"].includes(fetchSite);
}

export function requireTrustedOrigin(req, res, next) {
  if (!MUTATION_METHODS.has(req.method)) {
    next();
    return;
  }

  if (!hasTrustedMutationHeader(req)) {
    res.status(403).json({
      code: "REQUEST_INTENT_REQUIRED",
      message: "La solicitud no incluye la cabecera de seguridad esperada."
    });
    return;
  }

  if (!hasTrustedFetchMetadata(req)) {
    res.status(403).json({
      code: "REQUEST_FETCH_SITE_REJECTED",
      message: "La solicitud no procede de un contexto de navegacion permitido."
    });
    return;
  }

  const requestOrigin = extractRequestOrigin(req);
  const allowedOrigins = buildAllowedOrigins();

  if (!requestOrigin) {
    if (!appConfig.isProduction) {
      next();
      return;
    }

    res.status(403).json({
      code: "REQUEST_ORIGIN_REQUIRED",
      message: "No se pudo verificar el origen seguro de la solicitud."
    });
    return;
  }

  if (!allowedOrigins.has(requestOrigin)) {
    res.status(403).json({
      code: "REQUEST_ORIGIN_REJECTED",
      message: "El origen de la solicitud no esta permitido."
    });
    return;
  }

  next();
}
