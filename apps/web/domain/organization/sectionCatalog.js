/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/domain/organization/sectionCatalog.js
 * Modulo principal: domain/organization
 * Rol del fichero: Archivo de soporte del dominio dominio compartido de organizacion. Participa en la implementacion actual de section catalog.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - formatSectionLabel()
 * - SECTION_OPTIONS
 * - EVENT_SCOPE_OPTIONS
 * - EVENT_SCOPE_CODES
 * - PUBLIC_SIGNUP_SECTION_OPTIONS
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export const SECTION_OPTIONS = [
  { value: "castores", label: "Castores" },
  { value: "lobatos", label: "Manada" },
  { value: "scouts", label: "Scouts" },
  { value: "escultas", label: "Escultas" },
  { value: "rovers", label: "Rovers" },
  { value: "kraal", label: "Kraal" },
  { value: "intendencia", label: "Intendencia" },
  { value: "apoyo", label: "Apoyo" }
];

export const EVENT_SCOPE_OPTIONS = SECTION_OPTIONS.filter(
  ({ value }) => !["intendencia", "apoyo"].includes(value)
);

export const EVENT_SCOPE_CODES = EVENT_SCOPE_OPTIONS.map((section) => section.value);

export const PUBLIC_SIGNUP_SECTION_OPTIONS = SECTION_OPTIONS.filter(({ value }) =>
  ["castores", "lobatos", "scouts", "escultas", "rovers"].includes(value)
);

const sectionLabels = Object.fromEntries(
  SECTION_OPTIONS.map((section) => [section.value, section.label])
);

export function formatSectionLabel(sectionCode) {
  const normalizedCode = String(sectionCode ?? "")
    .trim()
    .toLowerCase();

  return sectionLabels[normalizedCode] ?? String(sectionCode ?? "").trim();
}
