/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/admin/hooks/adminUsersQueryKeys.js
 * Modulo principal: src/auth/admin
 * Rol del fichero: Hook especializado del dominio auth frontend. Encapsula estado, queries o mutaciones relacionadas con admin users query keys.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - adminUsersQueryKeys
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export const adminUsersQueryKeys = {
  all: ["admin-users"],
  list(limit = 100) {
    return [...this.all, limit];
  }
};
