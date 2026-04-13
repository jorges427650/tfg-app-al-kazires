/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/hooks/useMerchWishlist.js
 * Modulo principal: src/merch
 * Rol del fichero: Hook especializado del dominio merch frontend. Encapsula estado, queries o mutaciones relacionadas con use merch wishlist.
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
 * - useMerchWishlist()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  listMerchWishlist,
  removeMerchWishlistItem,
  saveMerchWishlistItem
} from "../api/merch.js";
import { merchQueryKeys } from "./merchQueryKeys.js";

export function useMerchWishlist(userId, enabled = true) {
  const queryClient = useQueryClient();
  const queryKey = merchQueryKeys.wishlist(userId);

  const wishlistQuery = useQuery({
    queryKey,
    queryFn: listMerchWishlist,
    enabled: enabled && Boolean(userId),
    staleTime: 30_000
  });

  const toggleWishlistMutation = useMutation({
    mutationFn: async ({ itemId, shouldSave }) => {
      if (shouldSave) {
        await saveMerchWishlistItem(itemId);
      } else {
        await removeMerchWishlistItem(itemId);
      }

      return {
        itemId,
        saved: shouldSave
      };
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: merchQueryKeys.all })
      ]);
    }
  });

  const savedItems = wishlistQuery.data ?? [];
  const savedItemIds = savedItems.map((item) => item.itemId);

  return {
    ...wishlistQuery,
    savedItems,
    savedItemIds,
    isTogglePending: toggleWishlistMutation.isPending,
    isSaved(itemId) {
      return savedItemIds.includes(itemId);
    },
    toggleWishlist(itemId) {
      if (!userId || !itemId) {
        return;
      }

      toggleWishlistMutation.mutate({
        itemId,
        shouldSave: !savedItemIds.includes(itemId)
      });
    }
  };
}
