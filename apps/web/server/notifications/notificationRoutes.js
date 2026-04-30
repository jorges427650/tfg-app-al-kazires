/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/notifications/notificationRoutes.js
 * Modulo principal: server/notifications
 * Rol del fichero: Router Express del dominio notificaciones. Expone inbox, lectura, SSE y suscripciones push.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-27
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/auth/authorization/guards.js
 * - apps/web/server/http/routeToolkit.js
 *
 * Puntos de entrada / bloques principales:
 * - GET /notifications
 * - GET /notifications/stream
 * - POST /notifications/push-subscriptions
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Router } from "express";
import { z } from "zod";
import {
  attachAuthSession,
  requireAuthenticatedSession
} from "../auth/authorization/guards.js";
import { createRouteHandler, sendJson } from "../http/routeToolkit.js";
import { getRequestNetworkKey } from "../security/requestNetwork.js";
import {
  listOwnNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  revokePushSubscription,
  upsertPushSubscription
} from "./notificationRepository.js";
import { getPushPublicConfig } from "./notificationPushService.js";
import { openNotificationsRealtimeStream } from "./notificationRealtimeService.js";

const notificationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(80).default(30)
});

const notificationParamsSchema = z.object({
  notificationId: z.string().min(1).max(64)
});

const pushSubscriptionSchema = z.object({
  endpoint: z.string().min(1).max(1000),
  keys: z.object({
    p256dh: z.string().min(1).max(255),
    auth: z.string().min(1).max(255)
  })
});

export const notificationRouter = Router();

notificationRouter.use(attachAuthSession);
notificationRouter.use(requireAuthenticatedSession);

notificationRouter.get(
  "/notifications",
  createRouteHandler(
    {
      fallbackCode: "NOTIFICATION_LIST_ERROR",
      fallbackMessage: "No se pudieron recuperar las notificaciones."
    },
    async (req, res) => {
      const query = notificationQuerySchema.parse(req.query ?? {});
      const result = await listOwnNotifications({
        userId: req.authSession?.userId,
        limit: query.limit
      });

      sendJson(res, {
        data: result
      });
    }
  )
);

notificationRouter.get(
  "/notifications/stream",
  createRouteHandler(
    {
      fallbackCode: "NOTIFICATION_STREAM_ERROR",
      fallbackMessage: "No se pudo abrir la conexion de notificaciones."
    },
    async (req, res) => {
      const releaseStream = await openNotificationsRealtimeStream(res, {
        networkKey: getRequestNetworkKey(req),
        userId: req.authSession?.userId ?? null,
        sessionId: req.authSession?.session?.sessionId ?? null
      });

      req.on("close", () => {
        releaseStream?.();
      });
    }
  )
);

notificationRouter.get(
  "/notifications/push-public-key",
  createRouteHandler(
    {
      fallbackCode: "PUSH_PUBLIC_KEY_ERROR",
      fallbackMessage: "No se pudo recuperar la configuracion push."
    },
    async (_req, res) => {
      const pushPublicConfig = await getPushPublicConfig();

      sendJson(res, {
        data: pushPublicConfig
      });
    }
  )
);

notificationRouter.post(
  "/notifications/push-subscriptions",
  createRouteHandler(
    {
      fallbackCode: "PUSH_SUBSCRIPTION_SAVE_ERROR",
      fallbackMessage: "No se pudo activar push en este dispositivo.",
      validationMessage: "La suscripcion push no es valida."
    },
    async (req, res) => {
      const subscription = pushSubscriptionSchema.parse(req.body ?? {});
      await upsertPushSubscription({
        userId: req.authSession?.userId,
        subscription,
        userAgent: req.get("user-agent")
      });

      sendJson(res, {
        status: 201,
        message: "Push activado en este dispositivo."
      });
    }
  )
);

notificationRouter.delete(
  "/notifications/push-subscriptions",
  createRouteHandler(
    {
      fallbackCode: "PUSH_SUBSCRIPTION_REVOKE_ERROR",
      fallbackMessage: "No se pudo desactivar push en este dispositivo.",
      validationMessage: "La suscripcion push no es valida."
    },
    async (req, res) => {
      const subscription = z.object({ endpoint: z.string().min(1).max(1000) }).parse(req.body ?? {});
      await revokePushSubscription({
        userId: req.authSession?.userId,
        endpoint: subscription.endpoint
      });

      sendJson(res, {
        message: "Push desactivado en este dispositivo."
      });
    }
  )
);

notificationRouter.patch(
  "/notifications/:notificationId/read",
  createRouteHandler(
    {
      fallbackCode: "NOTIFICATION_READ_ERROR",
      fallbackMessage: "No se pudo marcar la notificacion como leida.",
      validationMessage: "La notificacion solicitada no es valida."
    },
    async (req, res) => {
      const params = notificationParamsSchema.parse(req.params ?? {});
      const result = await markNotificationRead({
        userId: req.authSession?.userId,
        notificationId: params.notificationId
      });

      sendJson(res, {
        message: "Notificacion marcada como leida.",
        data: result
      });
    }
  )
);

notificationRouter.post(
  "/notifications/read-all",
  createRouteHandler(
    {
      fallbackCode: "NOTIFICATION_READ_ALL_ERROR",
      fallbackMessage: "No se pudieron marcar las notificaciones como leidas."
    },
    async (req, res) => {
      const result = await markAllNotificationsRead({
        userId: req.authSession?.userId
      });

      sendJson(res, {
        message: "Notificaciones marcadas como leidas.",
        data: result
      });
    }
  )
);
