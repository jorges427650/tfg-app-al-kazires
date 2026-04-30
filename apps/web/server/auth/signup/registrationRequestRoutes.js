/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/signup/registrationRequestRoutes.js
 * Modulo principal: server/auth/signup
 * Rol del fichero: Router Express del dominio alta backend. Declara endpoints HTTP, validacion de entrada, permisos y respuestas normalizadas.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/access/roleAccess.js
 * - apps/web/server/http/routeToolkit.js
 * - apps/web/server/auth/authorization/guards.js
 * - apps/web/server/auth/session/repository.js
 * - apps/web/server/notifications/emailSender.js
 * - apps/web/server/security/rateLimits.js
 * - apps/web/server/auth/signup/registrationRequestRepository.js
 * - apps/web/server/auth/signup/registrationRequestSchema.js
 *
 * Puntos de entrada / bloques principales:
 * - GET /registration-requests
 * - POST /registration-requests/:requestId/approve
 * - POST /registration-requests/:requestId/reject
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Router } from "express";
import { ADMIN_PANEL_ROLE_CODES } from "../../../domain/access/roleAccess.js";
import {
  createRouteHandler,
  sendJson
} from "../../http/routeToolkit.js";
import {
  attachAuthSession,
  requireAuthenticatedSession,
  requireRole
} from "../authorization/guards.js";
import { createPasswordSetupTokenForUser } from "../session/repository.js";
import { sendPasswordSetupEmail } from "../../notifications/emailSender.js";
import { adminReviewRateLimit } from "../../security/rateLimits.js";
import {
  approveRegistrationRequest,
  getRegistrationRequestSummary,
  listRegistrationRequests,
  rejectRegistrationRequest
} from "./registrationRequestRepository.js";
import {
  approveRegistrationRequestSchema,
  listRegistrationRequestsQuerySchema,
  rejectRegistrationRequestSchema
} from "./registrationRequestSchema.js";

export const registrationRequestRouter = Router();

const adminReviewGuards = [
  attachAuthSession,
  requireAuthenticatedSession,
  requireRole(ADMIN_PANEL_ROLE_CODES),
  adminReviewRateLimit
];

function logActivationDeliveryFailure(error, result) {
  console.error("[registration-requests] activation email failed", {
    userId: result.approvedUserId,
    email: result.email,
    code: error?.code,
    response: error?.response,
    responseCode: error?.responseCode,
    command: error?.command,
    message: error instanceof Error ? error.message : String(error)
  });
}

registrationRequestRouter.get(
  "/registration-requests",
  ...adminReviewGuards,
  createRouteHandler(
    {
      fallbackCode: "REGISTRATION_REQUEST_LIST_ERROR",
      fallbackMessage: "No se pudieron recuperar las solicitudes.",
      validationMessage: "El filtro de solicitudes no es valido."
    },
    async (req, res) => {
      const query = listRegistrationRequestsQuerySchema.parse(req.query ?? {});
      const [items, summary] = await Promise.all([
        listRegistrationRequests({ status: query.status, limit: query.limit }),
        getRegistrationRequestSummary({ status: query.status })
      ]);

      sendJson(res, {
        data: {
          status: query.status,
          items,
          summary
        }
      });
    }
  )
);

registrationRequestRouter.post(
  "/registration-requests/:requestId/approve",
  ...adminReviewGuards,
  createRouteHandler(
    {
      fallbackCode: "REGISTRATION_REQUEST_APPROVE_ERROR",
      fallbackMessage: "No se pudo aprobar la solicitud.",
      validationMessage: "Revisa los datos de aprobacion."
    },
    async (req, res) => {
      const payload = approveRegistrationRequestSchema.parse(req.body ?? {});
      const result = await approveRegistrationRequest({
        requestId: req.params.requestId,
        roleCodes: payload.roleCodes,
        reviewerId: req.authSession?.userId ?? null
      });

      const setupToken = await createPasswordSetupTokenForUser(result.approvedUserId);
      let activationDelivery = "recovery";

      try {
        await sendPasswordSetupEmail({
          email: result.email,
          fullName: result.fullName,
          setupToken: setupToken.token,
          expiresAt: new Date(setupToken.expiresAt)
        });
        activationDelivery = "email";
      } catch (error) {
        logActivationDeliveryFailure(error, result);
      }

      sendJson(res, {
        message:
          activationDelivery === "email"
            ? "Solicitud aprobada correctamente, usuario creado y correo de activacion enviado."
            : "Solicitud aprobada correctamente. Si la persona no recibe el correo de activacion, puede usar recuperacion desde acceso.",
        data: {
          ...result,
          activationDelivery,
          activationExpiresAt: setupToken.expiresAt
        }
      });
    }
  )
);

registrationRequestRouter.post(
  "/registration-requests/:requestId/reject",
  ...adminReviewGuards,
  createRouteHandler(
    {
      fallbackCode: "REGISTRATION_REQUEST_REJECT_ERROR",
      fallbackMessage: "No se pudo rechazar la solicitud.",
      validationMessage: "Revisa los datos del rechazo."
    },
    async (req, res) => {
      const payload = rejectRegistrationRequestSchema.parse(req.body ?? {});
      const result = await rejectRegistrationRequest({
        requestId: req.params.requestId,
        reviewReason: payload.reviewReason,
        reviewerId: req.authSession?.userId ?? null
      });

      sendJson(res, {
        message: "Solicitud rechazada correctamente.",
        data: result
      });
    }
  )
);
