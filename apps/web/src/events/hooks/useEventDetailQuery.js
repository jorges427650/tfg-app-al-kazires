/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/hooks/useEventDetailQuery.js
 * Modulo principal: src/events
 * Rol del fichero: Hook especializado del dominio events frontend. Encapsula estado, queries o mutaciones relacionadas con use event detail query.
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
 * - useEventDetailQuery()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { getEventDetail } from "../api/events.js";
import { eventQueryKeys, getEventAccessScope } from "./eventQueryKeys.js";

export function useEventDetailQuery(eventId) {
  const { isAuthenticated, isInitializing, session } = useAuth();
  const scope = getEventAccessScope(session);

  return useQuery({
    queryKey: eventQueryKeys.detail(scope, eventId),
    queryFn: () => getEventDetail(eventId),
    enabled: Boolean(eventId) && isAuthenticated && !isInitializing,
    staleTime: 30_000
  });
}
