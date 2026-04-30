/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/authorization/roleCatalog.js
 * Modulo principal: server/auth/authorization
 * Rol del fichero: Archivo de soporte del dominio autorizacion backend. Participa en la implementacion actual de role catalog.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - normalizeRoleName()
 * - mapLegacyRoleNameToCode()
 * - roleCatalog
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export const roleCatalog = [
  { code: "SCOUTER", name: "Scouter", legacyName: "scouter" },
  { code: "COORD_SECCION", name: "Coordinador de sección", legacyName: "coord_seccion" },
  { code: "COORD_GRUPO", name: "Coordinador de grupo", legacyName: "coord_grupo" },
  { code: "MERCH", name: "Merch", legacyName: "merch_manager" },
  { code: "ADMIN", name: "Admin", legacyName: "admin" }
];

export function normalizeRoleName(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

export function mapLegacyRoleNameToCode(value) {
  const normalized = normalizeRoleName(value);

  switch (normalized) {
    case "admin":
      return "ADMIN";
    case "scouter":
      return "SCOUTER";
    case "merch_manager":
    case "merch":
      return "MERCH";
    case "coord_grupo":
      return "COORD_GRUPO";
    case "coord_seccion":
      return "COORD_SECCION";
    default:
      return normalized ? normalized.toUpperCase() : null;
  }
}
