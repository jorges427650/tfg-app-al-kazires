/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/events/eventRoutes.js
 * Modulo principal: server/events
 * Rol del fichero: Router Express del dominio eventos backend. Declara endpoints HTTP, validacion de entrada, permisos y respuestas normalizadas.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/access/roleAccess.js
 * - apps/web/server/http/routeToolkit.js
 * - apps/web/server/auth/authorization/guards.js
 * - apps/web/server/security/rateLimits.js
 * - apps/web/server/security/requestNetwork.js
 * - apps/web/server/events/eventAttendanceSchema.js
 * - apps/web/server/events/eventSchema.js
 * - apps/web/server/events/eventRealtimeService.js
 *
 * Puntos de entrada / bloques principales:
 * - GET /events/stream
 * - GET /events
 * - GET /events/:eventId
 * - GET /events/:eventId/attendance
 * - POST /events/:eventId/attendance/pin
 * - DELETE /events/:eventId/attendance/pin
 * - POST /events/:eventId/attendance/check-in
 * - DELETE /events/:eventId/attendance/:attendanceId
 * - POST /events
 * - PUT /events/:eventId
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Router } from "express";
import {
  EVENT_CREATOR_ROLE_CODES,
  EVENT_MANAGER_ROLE_CODES
} from "../../domain/access/roleAccess.js";
import {
  createRouteHandler,
  sendJson
} from "../http/routeToolkit.js";
import {
  attachAuthSession,
  requireAuthenticatedSession,
  requireRole
} from "../auth/authorization/guards.js";
import {
  eventAttendanceCheckInRateLimit,
  eventAttendancePinManageRateLimit
} from "../security/rateLimits.js";
import { getRequestNetworkKey } from "../security/requestNetwork.js";
import {
  eventAttendanceCheckInSchema,
  eventAttendanceEntryParamsSchema,
  manageEventAttendancePinSchema
} from "./eventAttendanceSchema.js";
import { createEventSchema } from "./eventSchema.js";
import { openEventsRealtimeStream } from "./eventRealtimeService.js";
import {
  cancelEventAttendance,
  checkInToEventWithPin,
  closeEventAttendancePin,
  getEventAttendanceState,
  openEventAttendancePin
} from "./eventAttendanceRepository.js";
import {
  createEvent,
  deleteEvent,
  getReadableEventById,
  listReadableEvents,
  updateEvent
} from "./eventRepository.js";

export const eventRouter = Router();

eventRouter.use(attachAuthSession);
eventRouter.use(requireAuthenticatedSession);

eventRouter.get(
  "/events/stream",
  createRouteHandler(
    {
      fallbackCode: "EVENT_STREAM_ERROR",
      fallbackMessage: "No se pudo abrir el canal de actualizacion de eventos.",
      logLabel: "events-stream",
      unexpectedMessage: (error, fallbackMessage) =>
        error?.status === 429 && error?.message ? error.message : fallbackMessage,
      unexpectedStatus: 500
    },
    async (req, res) => {
      const release = await openEventsRealtimeStream(res, {
        networkKey: getRequestNetworkKey(req),
        userId: req.authSession?.userId ?? null,
        sessionId: req.authSession?.session?.sessionId ?? null
      });

      req.on("close", release);
      req.on("aborted", release);
    }
  )
);

eventRouter.get(
  "/events",
  createRouteHandler(
    {
      fallbackCode: "EVENT_LIST_ERROR",
      fallbackMessage: "No se pudieron recuperar los eventos."
    },
    async (req, res) => {
      const items = await listReadableEvents(req.authSession);

      sendJson(res, {
        data: {
          items
        }
      });
    }
  )
);

eventRouter.get(
  "/events/:eventId",
  createRouteHandler(
    {
      fallbackCode: "EVENT_DETAIL_ERROR",
      fallbackMessage: "No se pudo recuperar el detalle del evento."
    },
    async (req, res) => {
      const item = await getReadableEventById(req.authSession, req.params.eventId);

      sendJson(res, {
        data: {
          item
        }
      });
    }
  )
);

eventRouter.get(
  "/events/:eventId/attendance",
  createRouteHandler(
    {
      fallbackCode: "EVENT_ATTENDANCE_DETAIL_ERROR",
      fallbackMessage: "No se pudo recuperar el estado de asistencia del evento."
    },
    async (req, res) => {
      const item = await getEventAttendanceState(req.authSession, req.params.eventId);

      sendJson(res, {
        data: {
          item
        }
      });
    }
  )
);

eventRouter.post(
  "/events/:eventId/attendance/pin",
  requireRole(EVENT_MANAGER_ROLE_CODES),
  eventAttendancePinManageRateLimit,
  createRouteHandler(
    {
      fallbackCode: "EVENT_ATTENDANCE_PIN_OPEN_ERROR",
      fallbackMessage: "No se pudo abrir el PIN de asistencia.",
      validationMessage: "Revisa la duracion de la ventana del PIN."
    },
    async (req, res) => {
      const payload = manageEventAttendancePinSchema.parse(req.body ?? {});
      const item = await openEventAttendancePin({
        session: req.authSession,
        eventId: req.params.eventId,
        durationSeconds: payload.durationSeconds
      });

      sendJson(res, {
        message: "PIN de asistencia abierto correctamente.",
        data: {
          item
        }
      });
    }
  )
);

eventRouter.delete(
  "/events/:eventId/attendance/pin",
  requireRole(EVENT_MANAGER_ROLE_CODES),
  eventAttendancePinManageRateLimit,
  createRouteHandler(
    {
      fallbackCode: "EVENT_ATTENDANCE_PIN_CLOSE_ERROR",
      fallbackMessage: "No se pudo cerrar el PIN de asistencia."
    },
    async (req, res) => {
      const item = await closeEventAttendancePin({
        session: req.authSession,
        eventId: req.params.eventId
      });

      sendJson(res, {
        message: "PIN de asistencia cerrado correctamente.",
        data: {
          item
        }
      });
    }
  )
);

eventRouter.post(
  "/events/:eventId/attendance/check-in",
  eventAttendanceCheckInRateLimit,
  createRouteHandler(
    {
      fallbackCode: "EVENT_ATTENDANCE_CHECKIN_ERROR",
      fallbackMessage: "No se pudo registrar la asistencia en este momento.",
      validationMessage: "Introduce un PIN valido para registrar la asistencia."
    },
    async (req, res) => {
      const payload = eventAttendanceCheckInSchema.parse(req.body ?? {});
      const result = await checkInToEventWithPin({
        session: req.authSession,
        eventId: req.params.eventId,
        pinCode: payload.pinCode
      });

      sendJson(res, {
        message: result.alreadyCheckedIn
          ? "Tu asistencia ya estaba registrada para este evento."
          : "Asistencia registrada correctamente.",
        data: result
      });
    }
  )
);

eventRouter.delete(
  "/events/:eventId/attendance/:attendanceId",
  requireRole(EVENT_MANAGER_ROLE_CODES),
  eventAttendancePinManageRateLimit,
  createRouteHandler(
    {
      fallbackCode: "EVENT_ATTENDANCE_CANCEL_ERROR",
      fallbackMessage: "No se pudo anular la asistencia en este momento.",
      validationMessage: "La asistencia indicada no es valida."
    },
    async (req, res) => {
      const params = eventAttendanceEntryParamsSchema.parse(req.params ?? {});
      const result = await cancelEventAttendance({
        session: req.authSession,
        eventId: req.params.eventId,
        attendanceId: params.attendanceId
      });

      sendJson(res, {
        message:
          result.revokedCoins > 0
            ? `Asistencia anulada y ${result.revokedCoins} coin${result.revokedCoins === 1 ? "" : "s"} retirada${result.revokedCoins === 1 ? "" : "s"}.`
            : "Asistencia anulada correctamente.",
        data: result
      });
    }
  )
);

eventRouter.post(
  "/events",
  requireRole(EVENT_CREATOR_ROLE_CODES),
  createRouteHandler(
    {
      fallbackCode: "EVENT_CREATE_ERROR",
      fallbackMessage: "No se pudo crear el evento.",
      validationMessage: "Revisa los datos del evento."
    },
    async (req, res) => {
      const payload = createEventSchema.parse(req.body ?? {});
      const item = await createEvent({
        session: req.authSession,
        ...payload,
        createdBy: req.authSession?.userId ?? null
      });

      sendJson(res, {
        status: 201,
        message: "Evento creado correctamente.",
        data: {
          item
        }
      });
    }
  )
);

eventRouter.put(
  "/events/:eventId",
  requireRole(EVENT_MANAGER_ROLE_CODES),
  createRouteHandler(
    {
      fallbackCode: "EVENT_UPDATE_ERROR",
      fallbackMessage: "No se pudo actualizar el evento.",
      validationMessage: "Revisa los datos del evento."
    },
    async (req, res) => {
      const payload = createEventSchema.parse(req.body ?? {});
      const item = await updateEvent(req.params.eventId, payload);

      sendJson(res, {
        message: "Evento actualizado correctamente.",
        data: {
          item
        }
      });
    }
  )
);

eventRouter.delete(
  "/events/:eventId",
  requireRole(EVENT_MANAGER_ROLE_CODES),
  createRouteHandler(
    {
      fallbackCode: "EVENT_DELETE_ERROR",
      fallbackMessage: "No se pudo eliminar el evento."
    },
    async (req, res) => {
      const result = await deleteEvent(req.params.eventId);

      sendJson(res, {
        message: "Evento eliminado correctamente.",
        data: result
      });
    }
  )
);
