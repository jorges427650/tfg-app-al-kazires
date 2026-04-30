/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/profile/profileRoutes.js
 * Modulo principal: server/profile
 * Rol del fichero: Router Express del dominio profile backend. Expone endpoints
 * autenticados de actividad y resumen propio del perfil.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-19
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/http/routeToolkit.js
 * - apps/web/server/auth/authorization/guards.js
 * - apps/web/server/profile/profileRepository.js
 *
 * Puntos de entrada / bloques principales:
 * - GET /profile/activity
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Router } from "express";
import {
  attachAuthSession,
  requireAuthenticatedSession
} from "../auth/authorization/guards.js";
import { createRouteHandler, sendJson } from "../http/routeToolkit.js";
import { getProfileActivityForUser } from "./profileRepository.js";

export const profileRouter = Router();

const authenticatedGuards = [attachAuthSession, requireAuthenticatedSession];

profileRouter.get(
  "/profile/activity",
  ...authenticatedGuards,
  createRouteHandler(
    {
      fallbackCode: "PROFILE_ACTIVITY_READ_ERROR",
      fallbackMessage: "No se pudo recuperar la actividad del perfil."
    },
    async (req, res) => {
      const activity = await getProfileActivityForUser({
        userId: req.authSession?.userId
      });

      sendJson(res, {
        data: {
          activity
        }
      });
    }
  )
);
