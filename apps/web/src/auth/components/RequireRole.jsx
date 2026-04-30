/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/components/RequireRole.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a require role.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/context/AuthContext.jsx
 *
 * Puntos de entrada / bloques principales:
 * - RequireRole()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function RequireRole({ allowedRoles, children }) {
  const { session } = useAuth();
  const roleCodes = session?.roleCodes ?? [];
  const isAllowed = allowedRoles.some((roleCode) => roleCodes.includes(roleCode));

  if (!isAllowed) {
    return <Navigate to="/" replace />;
  }

  return children;
}
