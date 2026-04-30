/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/shared/policy.js
 * Modulo principal: server/auth/shared
 * Rol del fichero: Archivo de soporte del dominio proyecto. Participa en la implementacion actual de policy.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - isGroupEmail()
 * - GROUP_EMAIL_DOMAIN
 * - PUBLIC_SIGNUP_SECTION_CODES
 * - PROFILE_PHOTO_DATA_URL_MAX_LENGTH
 * - PROFILE_BANNER_DATA_URL_MAX_LENGTH
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export const GROUP_EMAIL_DOMAIN = "@al-kazires.org";
export const PUBLIC_SIGNUP_SECTION_CODES = ["castores", "lobatos", "scouts", "escultas", "rovers"];
export const PROFILE_PHOTO_DATA_URL_MAX_LENGTH = 450_000;
export const PROFILE_BANNER_DATA_URL_MAX_LENGTH = 900_000;

export function isGroupEmail(value) {
  return String(value ?? "").trim().toLowerCase().endsWith(GROUP_EMAIL_DOMAIN);
}
