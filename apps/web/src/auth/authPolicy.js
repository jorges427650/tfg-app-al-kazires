/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/authPolicy.js
 * Modulo principal: src/auth
 * Rol del fichero: Archivo de soporte del dominio auth frontend. Participa en la implementacion actual de auth policy.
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
 * - GROUP_EMAIL_PATTERN
 * - PROFILE_PHOTO_ACCEPT
 * - PROFILE_PHOTO_MAX_FILE_BYTES
 * - PROFILE_PHOTO_OUTPUT_SIZE
 * - PROFILE_PHOTO_OUTPUT_MAX_BYTES
 * - PROFILE_BANNER_ACCEPT
 * - PROFILE_BANNER_MAX_FILE_BYTES
 * - PROFILE_BANNER_OUTPUT_WIDTH
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export { PUBLIC_SIGNUP_SECTION_OPTIONS } from "../shared/sections/sectionCatalog.js";

export const GROUP_EMAIL_DOMAIN = "@al-kazires.org";
export const GROUP_EMAIL_PATTERN = /^[^\s@]+@al-kazires\.org$/i;
export const PROFILE_PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";
export const PROFILE_PHOTO_MAX_FILE_BYTES = 5 * 1024 * 1024;
export const PROFILE_PHOTO_OUTPUT_SIZE = 512;
export const PROFILE_PHOTO_OUTPUT_MAX_BYTES = 110 * 1024;
export const PROFILE_BANNER_ACCEPT = "image/jpeg,image/png,image/webp";
export const PROFILE_BANNER_MAX_FILE_BYTES = 5 * 1024 * 1024;
export const PROFILE_BANNER_OUTPUT_WIDTH = 1440;
export const PROFILE_BANNER_OUTPUT_HEIGHT = 480;
export const PROFILE_BANNER_OUTPUT_MAX_BYTES = 240 * 1024;

export function isGroupEmail(value) {
  return GROUP_EMAIL_PATTERN.test(String(value ?? "").trim());
}
