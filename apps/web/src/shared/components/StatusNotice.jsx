/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/components/StatusNotice.jsx
 * Modulo principal: src/shared
 * Rol del fichero: Componente React reutilizable del dominio shared frontend. Encapsula la UI y la interaccion principal asociada a status notice.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - StatusNotice()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export function StatusNotice({ tone = "info", children }) {
  const accessibilityProps =
    tone === "warning"
      ? { role: "alert", "aria-live": "assertive" }
      : { role: "status", "aria-live": "polite" };

  return (
    <div className={`status-notice status-notice-${tone}`} {...accessibilityProps}>
      {children}
    </div>
  );
}
