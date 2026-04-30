/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/wallet/walletRoutes.js
 * Modulo principal: server/wallet
 * Rol del fichero: Router Express del dominio wallet backend. Expone endpoints
 * autenticados de consulta para el saldo y el ledger del usuario.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-17
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/http/routeToolkit.js
 * - apps/web/server/auth/authorization/guards.js
 * - apps/web/server/wallet/walletRepository.js
 *
 * Puntos de entrada / bloques principales:
 * - GET /wallet
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Router } from "express";
import { createRouteHandler, sendJson } from "../http/routeToolkit.js";
import {
  attachAuthSession,
  requireAuthenticatedSession
} from "../auth/authorization/guards.js";
import { getWalletSnapshotForUser } from "./walletRepository.js";

export const walletRouter = Router();

const authenticatedGuards = [attachAuthSession, requireAuthenticatedSession];

walletRouter.get(
  "/wallet",
  ...authenticatedGuards,
  createRouteHandler(
    {
      fallbackCode: "WALLET_READ_ERROR",
      fallbackMessage: "No se pudo recuperar la wallet."
    },
    async (req, res) => {
      const wallet = await getWalletSnapshotForUser({
        userId: req.authSession?.userId
      });

      sendJson(res, {
        data: {
          wallet
        }
      });
    }
  )
);
