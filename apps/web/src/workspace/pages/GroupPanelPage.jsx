/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/workspace/pages/GroupPanelPage.jsx
 * Modulo principal: src/workspace
 * Rol del fichero: Pantalla React del dominio workspace interno frontend. Presenta la ruta o vista operativa asociada a group panel page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/components/SectionPlaceholder.jsx
 *
 * Puntos de entrada / bloques principales:
 * - GroupPanelPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { SectionPlaceholder } from "../../shared/components/SectionPlaceholder.jsx";

export function GroupPanelPage() {
  return (
    <SectionPlaceholder
      eyebrow="Panel coord. grupo"
      title="Panel de grupo vacío"
      description="Sin pendientes, tablas ni filtros simulados."
      note="Volverá en Sprint 2 con confirmación de asistencias y ámbito de coordinación."
      metaTitle="Panel de grupo"
      metaDescription="Vista de coordinación de grupo con seguimiento operativo y asistencias."
    />
  );
}
