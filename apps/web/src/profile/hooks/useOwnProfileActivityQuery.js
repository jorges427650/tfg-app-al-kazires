/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/profile/hooks/useOwnProfileActivityQuery.js
 * Modulo principal: src/profile
 * Rol del fichero: Hook especializado del dominio profile frontend. Encapsula estado, queries o mutaciones relacionadas con use own profile activity query.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/api/session.js
 *
 * Puntos de entrada / bloques principales:
 * - useOwnProfileActivityQuery()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useQuery } from "@tanstack/react-query";
import { fetchOwnProfileActivity } from "../../auth/api/session.js";

export function useOwnProfileActivityQuery(userId, enabled = true) {
  return useQuery({
    queryKey: ["own-profile-activity", userId ?? "anonymous"],
    queryFn: fetchOwnProfileActivity,
    enabled: Boolean(userId) && enabled,
    staleTime: 30_000
  });
}
