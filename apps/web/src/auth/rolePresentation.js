/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/rolePresentation.js
 * Modulo principal: src/auth
 * Rol del fichero: Archivo de soporte del dominio auth frontend. Participa en la implementacion actual de role presentation.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - formatRoleLabel()
 * - formatRoleList()
 * - ROLE_PRIORITY
 * - MANAGEABLE_ROLE_OPTIONS
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
const ROLE_LABELS = {
  ADMIN: "Admin",
  COORD_GRUPO: "Coordinador de grupo",
  COORD_SECCION: "Coordinador de seccion",
  MERCH: "Merch",
  SCOUTER: "Scouter"
};

export const ROLE_PRIORITY = ["ADMIN", "COORD_GRUPO", "COORD_SECCION", "MERCH", "SCOUTER"];

export const MANAGEABLE_ROLE_OPTIONS = [
  { value: "SCOUTER", label: ROLE_LABELS.SCOUTER, isBaseRole: true },
  { value: "COORD_SECCION", label: ROLE_LABELS.COORD_SECCION },
  { value: "COORD_GRUPO", label: ROLE_LABELS.COORD_GRUPO },
  { value: "MERCH", label: ROLE_LABELS.MERCH },
  { value: "ADMIN", label: ROLE_LABELS.ADMIN }
];

export function formatRoleLabel(roleCode) {
  const normalizedCode = String(roleCode ?? "")
    .trim()
    .toUpperCase();

  return ROLE_LABELS[normalizedCode] ?? String(roleCode ?? "").trim();
}

export function formatRoleList(roleCodes, separator = " - ") {
  const labels = (roleCodes ?? [])
    .map((roleCode) => formatRoleLabel(roleCode))
    .filter(Boolean);

  return labels.length ? labels.join(separator) : "Sin roles asignados";
}
