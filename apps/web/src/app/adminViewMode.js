/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/app/adminViewMode.js
 * Modulo principal: src/app
 * Rol del fichero: Archivo de soporte del dominio shell y routing frontend. Participa en la implementacion actual de admin view mode.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - readAdminViewMode()
 * - persistAdminViewMode()
 * - isAdminViewingAsUser()
 * - shouldExposeDeveloperUi()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
const ADMIN_VIEW_MODE_STORAGE_KEY = "al-kazires-admin-view-mode";

export function readAdminViewMode(defaultMode = "admin") {
  if (typeof window === "undefined") {
    return defaultMode;
  }

  const storedMode = window.localStorage.getItem(ADMIN_VIEW_MODE_STORAGE_KEY);
  return storedMode === "user" ? "user" : defaultMode;
}

export function persistAdminViewMode(mode) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    ADMIN_VIEW_MODE_STORAGE_KEY,
    mode === "user" ? "user" : "admin"
  );
}

export function isAdminViewingAsUser(isAdminUser = false) {
  return Boolean(isAdminUser) && readAdminViewMode() === "user";
}

export function shouldExposeDeveloperUi(isAdminUser = false) {
  return !isAdminViewingAsUser(isAdminUser);
}
