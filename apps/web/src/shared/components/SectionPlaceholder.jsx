/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/components/SectionPlaceholder.jsx
 * Modulo principal: src/shared
 * Rol del fichero: Componente React reutilizable del dominio shared frontend. Encapsula la UI y la interaccion principal asociada a section placeholder.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/hooks/usePageMetadata.js
 *
 * Puntos de entrada / bloques principales:
 * - SectionPlaceholder()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { usePageMetadata } from "../hooks/usePageMetadata.js";

export function SectionPlaceholder({ eyebrow, title, description, note, metaTitle, metaDescription }) {
  usePageMetadata({
    title: metaTitle ?? title,
    description: metaDescription ?? description
  });

  return (
    <section className="page-stack" aria-labelledby="page-title">
      <div className="hero-panel">
        <p className="eyebrow">{eyebrow}</p>
        <h1 id="page-title">{title}</h1>
        <p className="section-lead">{description}</p>
      </div>

      <article className="card">
          <h2 className="empty-state-title">Sin contenido real conectado todavía</h2>
        <p className="empty-state-copy">{note}</p>
      </article>
    </section>
  );
}
