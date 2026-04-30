/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/app/workspaceFeatureFlags.js
 * Modulo principal: src/app
 * Rol del fichero: Archivo de soporte del dominio shell y routing frontend. Declara flags temporales para no exponer paneles internos todavia no operativos.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-16
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - GROUP_PANEL_ENABLED
 * - SECTION_PANEL_ENABLED
 * - normalizeUnavailableWorkspacePath()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export const GROUP_PANEL_ENABLED = true;
export const SECTION_PANEL_ENABLED = true;

export function normalizeUnavailableWorkspacePath(path) {
  const value = String(path ?? "");

  if (value.startsWith("/panel/grupo")) {
    return GROUP_PANEL_ENABLED ? value : "/";
  }

  if (value.startsWith("/panel/seccion")) {
    return SECTION_PANEL_ENABLED ? value : "/";
  }

  return value;
}
