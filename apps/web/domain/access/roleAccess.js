/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/domain/access/roleAccess.js
 * Modulo principal: domain/access
 * Rol del fichero: Archivo de soporte del dominio dominio compartido de acceso. Participa en la implementacion actual de role access.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - hasAnyRole()
 * - canUseEventManagerActions()
 * - canUseEventCreatorActions()
 * - ADMIN_PANEL_ROLE_CODES
 * - EVENT_MANAGER_ROLE_CODES
 * - GROUP_PANEL_ROLE_CODES
 * - MERCH_MANAGER_ROLE_CODES
 * - SECTION_PANEL_ROLE_CODES
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export const ADMIN_PANEL_ROLE_CODES = ["ADMIN"];
export const EVENT_CREATOR_ROLE_CODES = ["ADMIN", "COORD_GRUPO", "COORD_SECCION"];
export const EVENT_MANAGER_ROLE_CODES = ["ADMIN", "COORD_GRUPO"];
export const GROUP_PANEL_ROLE_CODES = ["ADMIN", "COORD_GRUPO"];
export const MERCH_MANAGER_ROLE_CODES = ["ADMIN", "MERCH"];
export const SECTION_PANEL_ROLE_CODES = ["ADMIN", "COORD_GRUPO", "COORD_SECCION"];

export function hasAnyRole(roleCodes, allowedRoles) {
  const normalizedRoleCodes = Array.isArray(roleCodes) ? roleCodes : [];
  return allowedRoles.some((roleCode) => normalizedRoleCodes.includes(roleCode));
}

export function canUseEventManagerActions(roleCodes, { isViewingAsUser = false } = {}) {
  return !isViewingAsUser && hasAnyRole(roleCodes, EVENT_MANAGER_ROLE_CODES);
}

export function canUseEventCreatorActions(roleCodes, { isViewingAsUser = false } = {}) {
  return !isViewingAsUser && hasAnyRole(roleCodes, EVENT_CREATOR_ROLE_CODES);
}
