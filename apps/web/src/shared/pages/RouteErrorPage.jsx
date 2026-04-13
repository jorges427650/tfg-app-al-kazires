/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/pages/RouteErrorPage.jsx
 * Modulo principal: src/shared
 * Rol del fichero: Pantalla React del dominio shared frontend. Presenta la ruta o vista operativa asociada a route error page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/hooks/usePageMetadata.js
 *
 * Puntos de entrada / bloques principales:
 * - RouteErrorPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link, isRouteErrorResponse, useRouteError } from "react-router-dom";
import { usePageMetadata } from "../hooks/usePageMetadata.js";

function extractErrorMessage(error) {
  if (isRouteErrorResponse(error)) {
    return error.data?.message ?? error.statusText ?? "No se pudo abrir la vista solicitada.";
  }

  return error instanceof Error ? error.message : "No se pudo abrir la vista solicitada.";
}

function isChunkLoadError(error) {
  const message = extractErrorMessage(error);

  return (
    message.includes("Failed to fetch dynamically imported module") ||
    message.includes("Importing a module script failed") ||
    message.includes("Loading chunk") ||
    message.includes("ChunkLoadError")
  );
}

export function RouteErrorPage() {
  const error = useRouteError();
  const chunkLoadError = isChunkLoadError(error);
  const heading = chunkLoadError ? "La app necesita recargarse" : "Ha ocurrido un error inesperado";
  const description = chunkLoadError
    ? "La aplicacion se ha actualizado mientras estaba abierta. Recargala para cargar la version nueva y seguir con normalidad."
    : extractErrorMessage(error);

  usePageMetadata({
    title: chunkLoadError ? "Recargar aplicacion" : "Error inesperado",
    description
  });

  return (
    <section className="page-stack">
      <div className="hero-panel">
        <p className="eyebrow">{chunkLoadError ? "Actualizacion pendiente" : "Error de aplicacion"}</p>
        <h1>{heading}</h1>
        <p>{description}</p>
        <div className="action-row">
          {chunkLoadError ? (
            <button className="button button-primary" type="button" onClick={() => window.location.reload()}>
              Recargar app
            </button>
          ) : (
            <Link className="button button-primary" to="/">
              Ir a eventos
            </Link>
          )}
          <Link className="button button-secondary" to="/">
            Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}
