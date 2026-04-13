/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/session/cookies.js
 * Modulo principal: server/auth/session
 * Rol del fichero: Archivo de soporte del dominio sesion backend. Participa en la implementacion actual de cookies.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - readCookieValue()
 * - setSessionCookie()
 * - clearSessionCookie()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { appConfig } from "../../config/env.js";

function buildCookieAttributes(maxAgeSeconds) {
  const attributes = [
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Priority=High",
    `Max-Age=${maxAgeSeconds}`
  ];

  if (appConfig.isProduction) {
    attributes.push("Secure");
  }

  return attributes.join("; ");
}

export function readCookieValue(req, cookieName = appConfig.sessionCookieName) {
  const cookieHeader = req.headers.cookie;

  if (!cookieHeader) {
    return null;
  }

  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`));

  if (!cookie) {
    return null;
  }

  try {
    return decodeURIComponent(cookie.slice(cookieName.length + 1));
  } catch {
    return null;
  }
}

export function setSessionCookie(res, token, maxAgeSeconds, cookieName = appConfig.sessionCookieName) {
  res.setHeader(
    "Set-Cookie",
    `${cookieName}=${encodeURIComponent(token)}; ${buildCookieAttributes(maxAgeSeconds)}`
  );
}

export function clearSessionCookie(res, cookieName = appConfig.sessionCookieName) {
  res.setHeader(
    "Set-Cookie",
    `${cookieName}=; Path=/; HttpOnly; SameSite=Lax; Priority=High; Max-Age=0${appConfig.isProduction ? "; Secure" : ""}`
  );
}
