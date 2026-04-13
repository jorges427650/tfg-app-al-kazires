/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/hooks/useEventCheckInMutation.js
 * Modulo principal: src/events
 * Rol del fichero: Hook especializado del dominio events frontend. Encapsula estado, queries o mutaciones relacionadas con use event check in mutation.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/events/api/events.js
 * - apps/web/src/events/hooks/eventQueryKeys.js
 *
 * Puntos de entrada / bloques principales:
 * - useEventCheckInMutation()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { checkInToEvent } from "../api/events.js";
import { eventQueryKeys, getEventAccessScope } from "./eventQueryKeys.js";

export function useEventCheckInMutation() {
  const queryClient = useQueryClient();
  const { session, refreshSession } = useAuth();
  const scope = getEventAccessScope(session);
  const profileActivityQueryKey = ["own-profile-activity", session?.userId ?? "anonymous"];
  const walletQueryKey = ["own-wallet", session?.userId ?? "anonymous"];

  return useMutation({
    mutationFn: ({ eventId, payload }) => checkInToEvent(eventId, payload),
    onSuccess: async (result, variables) => {
      const nextItem = result?.data?.item ?? null;
      const eventId = nextItem?.eventId ?? variables?.eventId ?? null;

      if (nextItem && eventId) {
        queryClient.setQueryData(eventQueryKeys.attendance(scope, eventId), nextItem);
      }

      if (eventId) {
        await queryClient.invalidateQueries({
          queryKey: eventQueryKeys.attendance(scope, eventId)
        });
      }

      if (session?.userId) {
        await Promise.allSettled([
          queryClient.invalidateQueries({ queryKey: profileActivityQueryKey }),
          queryClient.invalidateQueries({ queryKey: walletQueryKey }),
          refreshSession()
        ]);
      }
    }
  });
}
