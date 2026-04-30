/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/http/registerDomainRoutes.js
 * Modulo principal: server/http
 * Rol del fichero: Router Express del dominio composicion HTTP backend. Declara endpoints HTTP, validacion de entrada, permisos y respuestas normalizadas.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/auth/session/routes.js
 * - apps/web/server/auth/signup/emailVerificationRoutes.js
 * - apps/web/server/auth/signup/registrationRequestRoutes.js
 * - apps/web/server/events/eventRoutes.js
 * - apps/web/server/merch/merchRoutes.js
 * - apps/web/server/profile/profileRoutes.js
 * - apps/web/server/wallet/walletRoutes.js
 * - apps/web/server/security/noStore.js
 * - apps/web/server/security/requestOrigin.js
 *
 * Puntos de entrada / bloques principales:
 * - registerDomainRoutes()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { authSessionRouter } from "../auth/session/routes.js";
import { emailVerificationRouter } from "../auth/signup/emailVerificationRoutes.js";
import { registrationRequestRouter } from "../auth/signup/registrationRequestRoutes.js";
import { eventRouter } from "../events/eventRoutes.js";
import { merchRouter } from "../merch/merchRoutes.js";
import { notificationRouter } from "../notifications/notificationRoutes.js";
import { profileRouter } from "../profile/profileRoutes.js";
import { walletRouter } from "../wallet/walletRoutes.js";
import { applyNoStoreHeaders } from "../security/noStore.js";
import { requireTrustedOrigin } from "../security/requestOrigin.js";

export function registerDomainRoutes(app) {
  app.use("/auth", applyNoStoreHeaders);
  app.use("/auth", requireTrustedOrigin);
  app.use("/auth", authSessionRouter);
  app.use("/auth", emailVerificationRouter);
  app.use("/auth", registrationRequestRouter);

  app.use("/api", applyNoStoreHeaders);
  app.use("/api", requireTrustedOrigin);
  app.use("/api", eventRouter);
  app.use("/api", merchRouter);
  app.use("/api", notificationRouter);
  app.use("/api", profileRouter);
  app.use("/api", walletRouter);

  app.use("/auth", (_req, res) => {
    res.status(404).json({
      code: "AUTH_ROUTE_NOT_FOUND",
      message: "La ruta solicitada no existe."
    });
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({
      code: "API_ROUTE_NOT_FOUND",
      message: "La ruta API solicitada no existe."
    });
  });
}
