/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/app.js
 * Modulo principal: proyecto
 * Rol del fichero: Composition root de Express: construye la app HTTP, aplica middlewares globales, publica media gestionada y monta las rutas de dominio, salud, SPA y errores.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 * - apps/web/server/http/registerDomainRoutes.js
 * - apps/web/server/http/registerErrorHandling.js
 * - apps/web/server/http/registerHealthRoutes.js
 * - apps/web/server/http/registerSpaRoutes.js
 * - apps/web/server/security/securityHeaders.js
 *
 * Puntos de entrada / bloques principales:
 * - createApp()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import express from "express";
import { appConfig } from "./config/env.js";
import { registerDomainRoutes } from "./http/registerDomainRoutes.js";
import { registerErrorHandling } from "./http/registerErrorHandling.js";
import { registerHealthRoutes } from "./http/registerHealthRoutes.js";
import { registerSpaRoutes } from "./http/registerSpaRoutes.js";
import { createSecurityHeadersMiddleware } from "./security/securityHeaders.js";

export function createApp(config = appConfig) {
  const app = express();
  const managedMediaStaticOptions = {
    immutable: true,
    index: false,
    maxAge: "1y"
  };

  // These middlewares define the runtime contract for every domain handler:
  // proxy trust, security headers, bounded body parsing and managed media delivery.
  app.set("trust proxy", config.trustProxy);
  app.disable("x-powered-by");
  app.use(createSecurityHeadersMiddleware());
  app.use(
    express.json({
      limit: "768kb",
      strict: true
    })
  );
  app.use(
    express.urlencoded({
      extended: false,
      limit: "64kb",
      parameterLimit: 20
    })
  );
  app.use(
    config.mediaPublicBaseUrl,
    express.static(config.mediaStorageDir, {
      ...managedMediaStaticOptions,
      fallthrough: Boolean(config.mediaFallbackStorageDir)
    })
  );
  if (config.mediaFallbackStorageDir) {
    app.use(
      config.mediaPublicBaseUrl,
      express.static(config.mediaFallbackStorageDir, {
        ...managedMediaStaticOptions,
        fallthrough: false
      })
    );
  }

  // Route order matters: business endpoints first, then diagnostics, SPA fallback
  // and finally the central error translator.
  registerDomainRoutes(app);
  registerHealthRoutes(app);
  registerSpaRoutes(app, express);
  registerErrorHandling(app);

  return app;
}
