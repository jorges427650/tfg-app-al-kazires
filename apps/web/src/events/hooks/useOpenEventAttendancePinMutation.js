/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/hooks/useOpenEventAttendancePinMutation.js
 * Modulo principal: src/events
 * Rol del fichero: Hook especializado del dominio events frontend. Encapsula estado, queries o mutaciones relacionadas con use open event attendance pin mutation.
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
 * - useOpenEventAttendancePinMutation()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { openEventAttendancePin } from "../api/events.js";
import { eventQueryKeys, getEventAccessScope } from "./eventQueryKeys.js";

export function useOpenEventAttendancePinMutation() {
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const scope = getEventAccessScope(session);

  return useMutation({
    mutationFn: ({ eventId, payload }) => openEventAttendancePin(eventId, payload),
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
    }
  });
}
