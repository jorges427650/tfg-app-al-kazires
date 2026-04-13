/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/hooks/merchQueryKeys.js
 * Modulo principal: src/merch
 * Rol del fichero: Hook especializado del dominio merch frontend. Encapsula estado, queries o mutaciones relacionadas con merch query keys.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - getMerchAccessScope()
 * - merchQueryKeys
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
function getRoleScopeKey(roleCodes) {
  return Array.isArray(roleCodes) ? [...roleCodes].sort().join(",") : "";
}

export function getMerchAccessScope(session) {
  return {
    userId: session?.userId ?? "guest",
    roles: getRoleScopeKey(session?.roleCodes ?? [])
  };
}

export const merchQueryKeys = {
  all: ["merch"],
  list(scope) {
    return ["merch", "list", scope.userId, scope.roles];
  },
  detail(scope, itemId) {
    return ["merch", "detail", scope.userId, scope.roles, itemId ?? ""];
  },
  wishlist(userId) {
    return ["merch", "wishlist", userId ?? "anonymous"];
  }
};
