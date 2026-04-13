/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/hooks/useCloseEventAttendancePinMutation.js
 * Modulo principal: src/events
 * Rol del fichero: Hook especializado del dominio events frontend. Encapsula estado, queries o mutaciones relacionadas con use close event attendance pin mutation.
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
 * - useCloseEventAttendancePinMutation()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { closeEventAttendancePin } from "../api/events.js";
import { eventQueryKeys, getEventAccessScope } from "./eventQueryKeys.js";

export function useCloseEventAttendancePinMutation() {
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const scope = getEventAccessScope(session);

  return useMutation({
    mutationFn: (eventId) => closeEventAttendancePin(eventId),
    onSuccess: async (result, eventId) => {
      const nextItem = result?.data?.item ?? null;
      const targetEventId = nextItem?.eventId ?? eventId ?? null;

      if (nextItem && targetEventId) {
        queryClient.setQueryData(eventQueryKeys.attendance(scope, targetEventId), nextItem);
      }

      if (targetEventId) {
        await queryClient.invalidateQueries({
          queryKey: eventQueryKeys.attendance(scope, targetEventId)
        });
      }
    }
  });
}
