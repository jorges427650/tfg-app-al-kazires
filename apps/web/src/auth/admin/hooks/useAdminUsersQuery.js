/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/admin/hooks/useAdminUsersQuery.js
 * Modulo principal: src/auth/admin
 * Rol del fichero: Hook especializado del dominio auth frontend. Encapsula estado, queries o mutaciones relacionadas con use admin users query.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/admin/api/adminUsers.js
 * - apps/web/src/auth/admin/hooks/adminUsersQueryKeys.js
 *
 * Puntos de entrada / bloques principales:
 * - useAdminUsersQuery()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useQuery } from "@tanstack/react-query";
import { listAdminUsers } from "../api/adminUsers.js";
import { adminUsersQueryKeys } from "./adminUsersQueryKeys.js";

export function useAdminUsersQuery(limit = 100, enabled = true) {
  return useQuery({
    queryKey: adminUsersQueryKeys.list(limit),
    queryFn: () => listAdminUsers(limit),
    staleTime: 20_000,
    refetchInterval: enabled ? 60_000 : false,
    enabled
  });
}
