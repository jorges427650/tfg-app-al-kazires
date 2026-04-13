/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/components/MerchWishlistButton.jsx
 * Modulo principal: src/merch
 * Rol del fichero: Componente React reutilizable del dominio merch frontend. Encapsula la UI y la interaccion principal asociada a merch wishlist button.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - MerchWishlistButton()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
function BookmarkGlyph({ filled = false }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 4.75h10A1.25 1.25 0 0 1 18.25 6v13.1L12 15.6l-6.25 3.5V6A1.25 1.25 0 0 1 7 4.75Z"
      />
    </svg>
  );
}

export function MerchWishlistButton({
  isSaved,
  onToggle,
  pending = false,
  compact = false,
  className = ""
}) {
  const buttonClassName = [
    "merch-wishlist-button",
    compact ? "merch-wishlist-button-compact" : "",
    isSaved ? "merch-wishlist-button-active" : "",
    className
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={buttonClassName}
      onClick={onToggle}
      disabled={pending}
      aria-pressed={isSaved}
    >
      <BookmarkGlyph filled={isSaved} />
      <span>{isSaved ? "En deseos" : "Guardar"}</span>
    </button>
  );
}
