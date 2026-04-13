/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/hooks/useDeleteMerchItemMutation.js
 * Modulo principal: src/merch
 * Rol del fichero: Hook especializado del dominio merch frontend. Encapsula estado, queries o mutaciones relacionadas con use delete merch item mutation.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/merch/api/merch.js
 * - apps/web/src/merch/hooks/merchQueryKeys.js
 *
 * Puntos de entrada / bloques principales:
 * - useDeleteMerchItemMutation()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteMerchItem } from "../api/merch.js";
import { merchQueryKeys } from "./merchQueryKeys.js";

export function useDeleteMerchItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteMerchItem,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: merchQueryKeys.all });
    }
  });
}
