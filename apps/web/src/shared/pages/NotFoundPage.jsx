/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/pages/NotFoundPage.jsx
 * Modulo principal: src/shared
 * Rol del fichero: Pantalla React del dominio shared frontend. Presenta la ruta o vista operativa asociada a not found page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/hooks/usePageMetadata.js
 *
 * Puntos de entrada / bloques principales:
 * - NotFoundPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link } from "react-router-dom";
import { usePageMetadata } from "../hooks/usePageMetadata.js";

export function NotFoundPage() {
  usePageMetadata({
    title: "Pagina no encontrada",
    description: "La ruta solicitada no existe dentro de la app."
  });

  return (
    <section className="page-stack">
      <div className="hero-panel">
        <p className="eyebrow">Ruta no encontrada</p>
        <h1>Esta pagina no existe en la base de v1</h1>
        <p>
          La estructura de rutas ya está preparada. Si has llegado aquí, vuelve a la lista de
          eventos y continúa desde una ruta válida.
        </p>
        <div className="action-row">
          <Link className="button button-primary" to="/">
            Ir a eventos
          </Link>
        </div>
      </div>
    </section>
  );
}
