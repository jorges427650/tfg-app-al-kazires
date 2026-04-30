/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/components/PublicOnlyRoute.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a public only route.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/app/navigationPersistence.js
 *
 * Puntos de entrada / bloques principales:
 * - PublicOnlyRoute()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { readLastAppPath } from "../../app/navigationPersistence.js";

function AuthLoadingState() {
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="auth-body">
          <div className="status-notice status-notice-info" role="status" aria-live="polite">
            Comprobando si ya existe una sesión activa...
          </div>
        </div>
      </section>
    </main>
  );
}

export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();
  const fallbackPath = location.state?.from?.pathname ?? readLastAppPath("/");

  if (isInitializing) {
    return <AuthLoadingState />;
  }

  if (isAuthenticated) {
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}
