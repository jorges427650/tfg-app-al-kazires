/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/security/securityHeaders.js
 * Modulo principal: server/security
 * Rol del fichero: Archivo de soporte del dominio seguridad backend. Participa en la implementacion actual de security headers.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - buildMetaContentSecurityPolicy()
 * - createSecurityHeadersMiddleware()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import helmet from "helmet";
import { appConfig } from "../config/env.js";

function buildContentSecurityPolicyDirectives() {
  return {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", "data:"],
    fontSrc: ["'self'", "data:"],
    connectSrc: ["'self'"],
    manifestSrc: ["'self'"],
    workerSrc: ["'self'"],
    objectSrc: ["'none'"],
    baseUri: ["'self'"],
    formAction: ["'self'"],
    frameAncestors: ["'none'"],
    upgradeInsecureRequests: []
  };
}

function buildContentSecurityPolicy() {
  if (!appConfig.isProduction) {
    return false;
  }

  return {
    useDefaults: true,
    directives: buildContentSecurityPolicyDirectives()
  };
}

export function buildMetaContentSecurityPolicy() {
  if (!appConfig.isProduction) {
    return null;
  }

  // Meta-delivered CSP cannot enforce frame-ancestors, but it still provides
  // a useful client-side fallback when an upstream proxy rewrites headers.
  return [
    "default-src 'self'",
    "script-src 'self'",
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests"
  ].join("; ");
}

export function createSecurityHeadersMiddleware() {
  return helmet({
    contentSecurityPolicy: buildContentSecurityPolicy(),
    crossOriginEmbedderPolicy: false,
    permissionsPolicy: {
      features: {
        camera: [],
        geolocation: [],
        microphone: [],
        payment: [],
        usb: []
      }
    },
    referrerPolicy: {
      policy: "strict-origin-when-cross-origin"
    }
  });
}
