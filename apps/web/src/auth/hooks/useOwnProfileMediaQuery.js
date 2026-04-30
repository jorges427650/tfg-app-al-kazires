/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/hooks/useOwnProfileMediaQuery.js
 * Modulo principal: src/auth
 * Rol del fichero: Hook especializado del dominio auth frontend. Encapsula estado, queries o mutaciones relacionadas con use own profile media query.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/api/session.js
 *
 * Puntos de entrada / bloques principales:
 * - useOwnProfileMediaQuery()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useQuery } from "@tanstack/react-query";
import { fetchOwnProfileMedia } from "../api/session.js";

export function useOwnProfileMediaQuery(userId, enabled = true) {
  return useQuery({
    queryKey: ["own-profile-media", userId ?? "anonymous"],
    queryFn: fetchOwnProfileMedia,
    enabled: Boolean(userId) && enabled,
    staleTime: 5 * 60_000,
    gcTime: 15 * 60_000,
    refetchOnMount: true,
    refetchOnWindowFocus: false
  });
}
