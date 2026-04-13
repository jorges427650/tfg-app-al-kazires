/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/settings/sessionPresentation.js
 * Modulo principal: src/settings
 * Rol del fichero: Archivo de soporte del dominio settings frontend. Participa en la implementacion actual de session presentation.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - formatSessionDeviceLabel()
 * - formatSessionDateTime()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
function detectPlatform(userAgent) {
  if (!userAgent) {
    return "Dispositivo sin identificar";
  }

  if (/iphone/i.test(userAgent)) {
    return "iPhone";
  }

  if (/ipad/i.test(userAgent)) {
    return "iPad";
  }

  if (/android/i.test(userAgent)) {
    return "Android";
  }

  if (/windows/i.test(userAgent)) {
    return "Windows";
  }

  if (/macintosh|mac os x/i.test(userAgent)) {
    return "Mac";
  }

  if (/linux/i.test(userAgent)) {
    return "Linux";
  }

  return "Dispositivo sin identificar";
}

function detectBrowser(userAgent) {
  if (!userAgent) {
    return "";
  }

  if (/edg\//i.test(userAgent)) {
    return "Edge";
  }

  if (/chrome\//i.test(userAgent) && !/edg\//i.test(userAgent)) {
    return "Chrome";
  }

  if (/firefox\//i.test(userAgent)) {
    return "Firefox";
  }

  if (/safari\//i.test(userAgent) && !/chrome\//i.test(userAgent)) {
    return "Safari";
  }

  return "";
}

export function formatSessionDeviceLabel(userAgent) {
  const platform = detectPlatform(userAgent);
  const browser = detectBrowser(userAgent);

  return browser ? `${platform} · ${browser}` : platform;
}

export function formatSessionDateTime(value) {
  if (!value) {
    return "Sin dato";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Sin dato";
  }

  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}
