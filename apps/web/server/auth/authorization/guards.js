/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/authorization/guards.js
 * Modulo principal: server/auth/authorization
 * Rol del fichero: Archivo de soporte del dominio autorizacion backend. Participa en la implementacion actual de guards.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/auth/session/repository.js
 * - apps/web/server/auth/session/cookies.js
 * - apps/web/server/auth/session/clientContext.js
 *
 * Puntos de entrada / bloques principales:
 * - attachAuthSession()
 * - requireAuthenticatedSession()
 * - requireRole()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { getSessionFromToken } from "../session/repository.js";
import { readCookieValue } from "../session/cookies.js";
import { getSessionClientContext } from "../session/clientContext.js";

export async function attachAuthSession(req, _res, next) {
  try {
    const sessionToken = readCookieValue(req);
    req.authSession = await getSessionFromToken(sessionToken, {
      sessionContext: getSessionClientContext(req)
    });
    next();
  } catch (error) {
    next(error);
  }
}

export function requireAuthenticatedSession(req, res, next) {
  if (!req.authSession) {
    res.status(401).json({
      code: "AUTH_REQUIRED",
      message: "Necesitas iniciar sesión para acceder a este recurso."
    });
    return;
  }

  next();
}

export function requireRole(allowedRoles) {
  return (req, res, next) => {
    const roleCodes = req.authSession?.roleCodes ?? [];
    const isAllowed = allowedRoles.some((roleCode) => roleCodes.includes(roleCode));

    if (!isAllowed) {
      res.status(403).json({
        code: "AUTH_FORBIDDEN",
        message: "No tienes permisos para realizar esta acción."
      });
      return;
    }

    next();
  };
}
