/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/components/RoutePendingState.jsx
 * Modulo principal: src/shared
 * Rol del fichero: Componente React reutilizable del dominio shared frontend. Encapsula la UI y la interaccion principal asociada a route pending state.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - RoutePendingState()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export function RoutePendingState({ title = "Cargando vista", copy = "Estamos preparando la pantalla solicitada." }) {
  return (
    <section className="route-pending-state" role="status" aria-live="polite" aria-busy="true">
      <div className="route-pending-state-card">
        <p className="empty-state-title">{title}</p>
        <p className="empty-state-copy">{copy}</p>
      </div>
    </section>
  );
}
