/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/components/RequireAuth.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a require auth.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/context/AuthContext.jsx
 *
 * Puntos de entrada / bloques principales:
 * - RequireAuth()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function AuthLoadingState() {
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="auth-body">
          <div className="status-notice status-notice-info" role="status" aria-live="polite">
            Comprobando tu sesión antes de mostrar contenido protegido...
          </div>
        </div>
      </section>
    </main>
  );
}

export function RequireAuth({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <AuthLoadingState />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/acceso" replace state={{ from: location }} />;
  }

  return children;
}
