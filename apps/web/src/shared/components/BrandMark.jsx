/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/components/BrandMark.jsx
 * Modulo principal: src/shared
 * Rol del fichero: Componente React reutilizable del dominio shared frontend. Encapsula la UI y la interaccion principal asociada a brand mark.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - BrandMark()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export function BrandMark() {
  return (
    <img
      className="brand-mark"
      src="/icons/Al-KaziresLogo-transparent.png"
      alt=""
      loading="eager"
      decoding="async"
    />
  );
}
