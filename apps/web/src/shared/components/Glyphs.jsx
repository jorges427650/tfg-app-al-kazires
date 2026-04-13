/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/components/Glyphs.jsx
 * Modulo principal: src/shared
 * Rol del fichero: Componente React reutilizable del dominio shared frontend. Encapsula la UI y la interaccion principal asociada a glyphs.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - SearchGlyph()
 * - FilterGlyph()
 * - CalendarGlyph()
 * - ClockGlyph()
 * - MapPinGlyph()
 * - PlusGlyph()
 * - CoinGlyph()
 * - RefreshGlyph()
 * - ChevronLeftGlyph()
 * - BellGlyph()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
function createIconPath(props) {
  return {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    ...props
  };
}

export function SearchGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" {...createIconPath()} />
      <path d="M16 16l4.5 4.5" {...createIconPath()} />
    </svg>
  );
}

export function FilterGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h10" {...createIconPath()} />
      <path d="M18 7h2" {...createIconPath()} />
      <circle cx="16" cy="7" r="2" {...createIconPath()} />
      <path d="M4 12h4" {...createIconPath()} />
      <path d="M12 12h8" {...createIconPath()} />
      <circle cx="10" cy="12" r="2" {...createIconPath()} />
      <path d="M4 17h8" {...createIconPath()} />
      <path d="M16 17h4" {...createIconPath()} />
      <circle cx="14" cy="17" r="2" {...createIconPath()} />
    </svg>
  );
}

export function CalendarGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="5.5" width="16" height="14" rx="3" {...createIconPath()} />
      <path d="M8 3.5v4" {...createIconPath()} />
      <path d="M16 3.5v4" {...createIconPath()} />
      <path d="M4 10h16" {...createIconPath()} />
    </svg>
  );
}

export function ClockGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" {...createIconPath()} />
      <path d="M12 7.8v4.8l3.1 1.8" {...createIconPath()} />
    </svg>
  );
}

export function MapPinGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 20.2c3.8-4.4 5.7-7.4 5.7-10.1A5.7 5.7 0 1 0 6.3 10c0 2.7 1.9 5.7 5.7 10.2Z"
        {...createIconPath()}
      />
      <circle cx="12" cy="10" r="2.1" {...createIconPath()} />
    </svg>
  );
}

export function PlusGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14" {...createIconPath()} />
      <path d="M5 12h14" {...createIconPath()} />
    </svg>
  );
}

export function CoinGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <ellipse cx="12" cy="6.5" rx="7" ry="2.8" {...createIconPath()} />
      <path d="M5 6.5v4c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-4" {...createIconPath()} />
      <path d="M5 10.5v4c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-4" {...createIconPath()} />
      <path d="M5 14.5v3c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-3" {...createIconPath()} />
    </svg>
  );
}

export function RefreshGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 6v5h-5" {...createIconPath()} />
      <path d="M5 18v-5h5" {...createIconPath()} />
      <path d="M18.2 11A6.8 6.8 0 0 0 6.8 6.8L5 8" {...createIconPath()} />
      <path d="M5.8 13A6.8 6.8 0 0 0 17.2 17.2L19 16" {...createIconPath()} />
    </svg>
  );
}

export function ChevronLeftGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 5.5 8.5 12l6.5 6.5" {...createIconPath()} />
    </svg>
  );
}

export function BellGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9.8 18h4.4" {...createIconPath()} />
      <path
        d="M6.8 16.5h10.4c-1.2-1.1-1.7-2.4-1.7-4.6 0-2.7-1.4-4.7-3.5-5.3V5.8a1 1 0 1 0-2 0v.8c-2.1.6-3.5 2.6-3.5 5.3 0 2.2-.5 3.5-1.7 4.6Z"
        {...createIconPath()}
      />
      <path d="M10 18a2 2 0 0 0 4 0" {...createIconPath()} />
    </svg>
  );
}

export function BagGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 9h11l-.9 9.2a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8Z" {...createIconPath()} />
      <path d="M9.5 9V7.8a2.5 2.5 0 0 1 5 0V9" {...createIconPath()} />
    </svg>
  );
}

export function UserGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3" {...createIconPath()} />
      <path d="M6.5 18.5c.9-2.4 3-3.7 5.5-3.7s4.6 1.3 5.5 3.7" {...createIconPath()} />
    </svg>
  );
}

export function MoreGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="5" cy="12" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="19" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function EditGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 19.5h4l9.9-9.9-4-4L4.5 15.5v4Z" {...createIconPath()} />
      <path d="m12.9 6.9 4 4" {...createIconPath()} />
      <path d="M14.8 4.9 17 2.7a1.6 1.6 0 0 1 2.3 0l2 2a1.6 1.6 0 0 1 0 2.3l-2.2 2.2" {...createIconPath()} />
    </svg>
  );
}

export function TrashGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5.5 7.5h13" {...createIconPath()} />
      <path d="M9.5 4.5h5" {...createIconPath()} />
      <path d="m8 7.5.8 11a1.8 1.8 0 0 0 1.8 1.6h2.8a1.8 1.8 0 0 0 1.8-1.6l.8-11" {...createIconPath()} />
      <path d="M10 11v5.5" {...createIconPath()} />
      <path d="M14 11v5.5" {...createIconPath()} />
    </svg>
  );
}

export function CloseGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 6 12 12" {...createIconPath()} />
      <path d="M18 6 6 18" {...createIconPath()} />
    </svg>
  );
}
