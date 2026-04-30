/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/admin/hooks/useAdminUsersMutation.js
 * Modulo principal: src/auth/admin
 * Rol del fichero: Hook especializado del dominio auth frontend. Encapsula estado, queries o mutaciones relacionadas con use admin users mutation.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/admin/hooks/adminUsersQueryKeys.js
 *
 * Puntos de entrada / bloques principales:
 * - useAdminUsersMutation()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminUsersQueryKeys } from "./adminUsersQueryKeys.js";

export function useAdminUsersMutation(mutationFn) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: adminUsersQueryKeys.all
      });
    }
  });
}
