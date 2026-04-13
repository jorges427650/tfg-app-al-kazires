/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/profile/hooks/useOwnWalletQuery.js
 * Modulo principal: src/profile
 * Rol del fichero: Hook especializado del dominio profile frontend. Encapsula estado, queries o mutaciones relacionadas con use own wallet query.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/api/session.js
 *
 * Puntos de entrada / bloques principales:
 * - useOwnWalletQuery()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useQuery } from "@tanstack/react-query";
import { fetchOwnWallet } from "../../auth/api/session.js";

export function useOwnWalletQuery(userId, enabled = true) {
  return useQuery({
    queryKey: ["own-wallet", userId ?? "anonymous"],
    queryFn: fetchOwnWallet,
    enabled: Boolean(userId) && enabled,
    staleTime: 30_000
  });
}
