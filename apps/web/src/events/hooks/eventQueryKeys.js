/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/hooks/eventQueryKeys.js
 * Modulo principal: src/events
 * Rol del fichero: Hook especializado del dominio events frontend. Encapsula estado, queries o mutaciones relacionadas con event query keys.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - getEventAccessScope()
 * - eventQueryKeys
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
function getRoleScopeKey(roleCodes) {
  return Array.isArray(roleCodes) ? [...roleCodes].sort().join(",") : "";
}

export function getEventAccessScope(session) {
  return {
    userId: session?.userId ?? "guest",
    section: session?.section ?? "",
    roles: getRoleScopeKey(session?.roleCodes ?? [])
  };
}

export const eventQueryKeys = {
  all: ["events"],
  list(scope) {
    return ["events", "list", scope.userId, scope.section, scope.roles];
  },
  detail(scope, eventId) {
    return ["events", "detail", scope.userId, scope.section, scope.roles, eventId ?? ""];
  },
  attendance(scope, eventId) {
    return ["events", "attendance", scope.userId, scope.section, scope.roles, eventId ?? ""];
  }
};
