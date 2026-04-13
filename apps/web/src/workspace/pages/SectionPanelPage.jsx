/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/workspace/pages/SectionPanelPage.jsx
 * Modulo principal: src/workspace
 * Rol del fichero: Pantalla React del dominio workspace interno frontend. Presenta la ruta o vista operativa asociada a section panel page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/components/SectionPlaceholder.jsx
 *
 * Puntos de entrada / bloques principales:
 * - SectionPanelPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { SectionPlaceholder } from "../../shared/components/SectionPlaceholder.jsx";

export function SectionPanelPage() {
  return (
    <SectionPlaceholder
      eyebrow="Panel coord. sección"
      title="Panel de sección vacío"
      description="Sin usuarios ni confirmaciones de ejemplo."
      note="Esta pantalla se reactivará cuando implementemos `stand_by` y confirmación real."
      metaTitle="Panel de sección"
      metaDescription="Panel de coordinación de sección con confirmaciones y seguimiento."
    />
  );
}
