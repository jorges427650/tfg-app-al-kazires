/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/hooks/useUpdateEventMutation.js
 * Modulo principal: src/events
 * Rol del fichero: Hook especializado del dominio events frontend. Encapsula estado, queries o mutaciones relacionadas con use update event mutation.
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
 * - useUpdateEventMutation()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { updateEvent } from "../api/events.js";
import { eventQueryKeys, getEventAccessScope } from "./eventQueryKeys.js";

function mergeUpdatedEventIntoList(currentItems, nextItem) {
  if (!Array.isArray(currentItems) || !nextItem?.eventId) {
    return currentItems;
  }

  let foundMatch = false;
  const nextItems = currentItems.map((item) => {
    if (item?.eventId !== nextItem.eventId) {
      return item;
    }

    foundMatch = true;
    return {
      ...item,
      ...nextItem
    };
  });

  return foundMatch ? nextItems : currentItems;
}

export function useUpdateEventMutation() {
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const scope = getEventAccessScope(session);

  return useMutation({
    mutationFn: ({ eventId, payload }) => updateEvent(eventId, payload),
    onSuccess: async (result, variables) => {
      const nextItem = result?.data?.item ?? null;
      const currentEventId = nextItem?.eventId ?? variables?.eventId ?? null;

      if (nextItem) {
        queryClient.setQueryData(eventQueryKeys.list(scope), (currentItems) =>
          mergeUpdatedEventIntoList(currentItems, nextItem)
        );

        queryClient.setQueryData(eventQueryKeys.detail(scope, currentEventId), nextItem);
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: eventQueryKeys.all }),
        currentEventId
          ? queryClient.invalidateQueries({
              queryKey: eventQueryKeys.detail(scope, currentEventId)
            })
          : Promise.resolve()
      ]);
    }
  });
}
