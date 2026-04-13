/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/pages/LegalPage.jsx
 * Modulo principal: src/shared
 * Rol del fichero: Pantalla React del dominio shared frontend. Presenta la ruta o vista operativa asociada a legal page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/hooks/usePageMetadata.js
 *
 * Puntos de entrada / bloques principales:
 * - LegalPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link, useParams } from "react-router-dom";
import { usePageMetadata } from "../hooks/usePageMetadata.js";

const legalDocuments = {
  privacidad: {
    eyebrow: "Legal",
    title: "Política de privacidad",
    summary:
      "Este espacio quedará ocupado por la política oficial del grupo para la app. Debe cubrir finalidad, base jurídica, plazos de conservación, derechos y canales de contacto."
  },
  terminos: {
    eyebrow: "Legal",
    title: "Términos de uso",
    summary:
      "Aquí se publicarán las condiciones de acceso, aprobación de cuentas, uso permitido, responsabilidades y procedimiento de baja lógica para la v1."
  },
  "proteccion-datos": {
    eyebrow: "Legal",
    title: "Información de protección de datos",
    summary:
      "Este documento recogerá el tratamiento de datos personales, medidas de seguridad, roles autorizados y trazabilidad de consentimientos aceptados."
  }
};

export function LegalPage() {
  const { documentId } = useParams();
  const document = legalDocuments[documentId] ?? legalDocuments.privacidad;
  usePageMetadata({
    title: document.title,
    description: document.summary
  });

  return (
    <main className="legal-shell">
      <section className="legal-card page-stack">
        <div className="hero-panel">
          <p className="eyebrow">{document.eyebrow}</p>
          <h1 className="legal-title">{document.title}</h1>
          <p>{document.summary}</p>
        </div>

        <article className="card">
          <h2 className="empty-state-title">Pendiente de versión jurídica definitiva</h2>
          <p className="empty-state-copy">
            La estructura legal está contemplada en requisitos y auth, pero el texto final debe
            cerrarse antes de habilitar el acceso operativo en producción.
          </p>
        </article>

        <div className="action-row">
          <Link className="button button-primary" to="/acceso">
            Volver al acceso
          </Link>
        </div>
      </section>
    </main>
  );
}
