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

export function resolveSessionCookieName(
  cookieName = appConfig.sessionCookieName,
  { isProduction = appConfig.isProduction } = {}
) {
  const normalizedCookieName =
    typeof cookieName === "string" && cookieName.trim().length ? cookieName.trim() : "akz_rt";

  if (!isProduction && normalizedCookieName.startsWith("__Host-")) {
    return normalizedCookieName.slice("__Host-".length);
  }

  return normalizedCookieName;
}

function resolveCookieNames(cookieName = appConfig.sessionCookieName) {
  return Array.from(
    new Set(
      [resolveSessionCookieName(cookieName), cookieName]
        .map((value) => (typeof value === "string" ? value.trim() : ""))
        .filter(Boolean)
    )
  );
}

function buildCookieAttributes(maxAgeSeconds, { isProduction = appConfig.isProduction } = {}) {
  const attributes = [
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Priority=High",
    `Max-Age=${maxAgeSeconds}`
  ];

  if (isProduction) {
    attributes.push("Secure");
  }

  return attributes.join("; ");
}

export function readCookieValue(req, cookieName = appConfig.sessionCookieName) {
  const cookieHeader = req.headers.cookie;

  if (!cookieHeader) {
    return null;
  }

  const cookieParts = cookieHeader.split(";").map((part) => part.trim());

  for (const currentCookieName of resolveCookieNames(cookieName)) {
    const cookie = cookieParts.find((part) => part.startsWith(`${currentCookieName}=`));

    if (!cookie) {
      continue;
    }

    try {
      return decodeURIComponent(cookie.slice(currentCookieName.length + 1));
    } catch {
      return null;
    }
  }

  return null;
}

export function setSessionCookie(res, token, maxAgeSeconds, cookieName = appConfig.sessionCookieName) {
  const effectiveCookieName = resolveSessionCookieName(cookieName);
  res.setHeader(
    "Set-Cookie",
    `${effectiveCookieName}=${encodeURIComponent(token)}; ${buildCookieAttributes(maxAgeSeconds)}`
  );
}

export function clearSessionCookie(res, cookieName = appConfig.sessionCookieName) {
  const clearCookieHeaders = resolveCookieNames(cookieName).map(
    (currentCookieName) =>
      `${currentCookieName}=; Path=/; HttpOnly; SameSite=Lax; Priority=High; Max-Age=0${appConfig.isProduction ? "; Secure" : ""}`
  );

  res.setHeader("Set-Cookie", clearCookieHeaders);
}
