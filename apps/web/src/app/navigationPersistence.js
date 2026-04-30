/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/app/navigationPersistence.js
 * Modulo principal: src/app
 * Rol del fichero: Archivo de soporte del dominio shell y routing frontend. Participa en la implementacion actual de navigation persistence.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - isRestorableAppPath()
 * - persistLastAppPath()
 * - readLastAppPath()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { normalizeUnavailableWorkspacePath } from "./workspaceFeatureFlags.js";

const LAST_APP_PATH_KEY = "al-kazires:last-app-path";

function buildFullPath(pathname, search = "", hash = "") {
  return `${pathname}${search}${hash}`;
}

function normalizeLegacyAppPath(path) {
  const value = normalizeUnavailableWorkspacePath(path);

  if (!value) {
    return value;
  }

  if (value.startsWith("/panel/admin/eventos")) {
    return "/panel/eventos";
  }

  if (value.startsWith("/panel/admin#crear-evento")) {
    return "/panel/eventos";
  }

  return value;
}

export function isRestorableAppPath(pathname) {
  if (typeof pathname !== "string" || !pathname.startsWith("/")) {
    return false;
  }

  return (
    pathname === "/" ||
    pathname.startsWith("/eventos/") ||
    pathname.startsWith("/tienda") ||
    pathname.startsWith("/perfil") ||
    pathname.startsWith("/wallet") ||
    pathname.startsWith("/panel/")
  );
}

export function persistLastAppPath(locationLike) {
  if (typeof window === "undefined" || !locationLike) {
    return;
  }

  const pathname = String(locationLike.pathname ?? "");

  if (!isRestorableAppPath(pathname)) {
    return;
  }

  try {
    window.localStorage.setItem(
      LAST_APP_PATH_KEY,
      normalizeLegacyAppPath(buildFullPath(pathname, locationLike.search ?? "", locationLike.hash ?? ""))
    );
  } catch {
    // localStorage puede no estar disponible en contextos endurecidos.
  }
}

export function readLastAppPath(fallbackPath = "/") {
  if (typeof window === "undefined") {
    return fallbackPath;
  }

  try {
    const value = normalizeLegacyAppPath(window.localStorage.getItem(LAST_APP_PATH_KEY));

    if (!value) {
      return fallbackPath;
    }

    const [pathname] = value.split(/[?#]/, 1);

    return isRestorableAppPath(pathname) ? value : fallbackPath;
  } catch {
    return fallbackPath;
  }
}
