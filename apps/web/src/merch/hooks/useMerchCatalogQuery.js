/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/hooks/useMerchCatalogQuery.js
 * Modulo principal: src/merch
 * Rol del fichero: Hook especializado del dominio merch frontend. Encapsula estado, queries o mutaciones relacionadas con use merch catalog query.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/merch/api/merch.js
 * - apps/web/src/merch/hooks/merchQueryKeys.js
 *
 * Puntos de entrada / bloques principales:
 * - useMerchCatalogQuery()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { listMerchItems } from "../api/merch.js";
import { getMerchAccessScope, merchQueryKeys } from "./merchQueryKeys.js";

export function useMerchCatalogQuery(enabled = true) {
  const { isAuthenticated, isInitializing, session } = useAuth();
  const scope = getMerchAccessScope(session);

  return useQuery({
    queryKey: merchQueryKeys.list(scope),
    queryFn: listMerchItems,
    staleTime: 30_000,
    enabled: enabled && isAuthenticated && !isInitializing
  });
}
