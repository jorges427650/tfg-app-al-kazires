/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/components/AuthFieldIcon.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a auth field icon.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - AuthFieldIcon()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export function AuthFieldIcon({ kind }) {
  const commonProps = {
    className: "field-icon",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.7",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  };

  if (kind === "mail") {
    return (
      <svg {...commonProps}>
        <path d="M4 7h16v10H4z" />
        <path d="m5 8 7 5 7-5" />
      </svg>
    );
  }

  if (kind === "lock") {
    return (
      <svg {...commonProps}>
        <path d="M7 10V8a5 5 0 0 1 10 0v2" />
        <rect x="5" y="10" width="14" height="10" rx="2" />
        <path d="M12 14v2" />
      </svg>
    );
  }

  if (kind === "pin") {
    return (
      <svg {...commonProps}>
        <rect x="4" y="6" width="16" height="12" rx="3" />
        <path d="M8 12h.01" />
        <path d="M12 12h.01" />
        <path d="M16 12h.01" />
      </svg>
    );
  }

  return (
    <svg {...commonProps}>
      <path d="M12 3v18" />
      <path d="M3 12h18" />
    </svg>
  );
}
