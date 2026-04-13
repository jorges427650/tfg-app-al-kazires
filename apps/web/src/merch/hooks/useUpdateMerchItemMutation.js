/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/hooks/useUpdateMerchItemMutation.js
 * Modulo principal: src/merch
 * Rol del fichero: Hook especializado del dominio merch frontend. Encapsula estado, queries o mutaciones relacionadas con use update merch item mutation.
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
 * - useUpdateMerchItemMutation()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateMerchItem } from "../api/merch.js";
import { merchQueryKeys } from "./merchQueryKeys.js";

export function useUpdateMerchItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, payload }) => updateMerchItem(itemId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: merchQueryKeys.all });
    }
  });
}
