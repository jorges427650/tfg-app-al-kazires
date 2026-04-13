/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/api/events.js
 * Modulo principal: src/events
 * Rol del fichero: Archivo de soporte del dominio events frontend. Participa en la implementacion actual de events.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/api/fetchJson.js
 *
 * Puntos de entrada / bloques principales:
 * - listEvents()
 * - getEventDetail()
 * - getEventAttendance()
 * - createEvent()
 * - updateEvent()
 * - deleteEvent()
 * - openEventAttendancePin()
 * - closeEventAttendancePin()
 * - checkInToEvent()
 * - cancelEventAttendance()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { fetchJson } from "../../shared/api/fetchJson.js";

export async function listEvents() {
  const result = await fetchJson("/api/events", {}, "No se pudieron recuperar los eventos.");
  return result.data?.items ?? [];
}

export async function getEventDetail(eventId) {
  const result = await fetchJson(`/api/events/${eventId}`, {}, "No se pudo recuperar el detalle del evento.");
  return result.data?.item ?? null;
}

export async function getEventAttendance(eventId) {
  const result = await fetchJson(
    `/api/events/${eventId}/attendance`,
    {},
    "No se pudo recuperar el estado de asistencia del evento."
  );
  return result.data?.item ?? null;
}

export async function createEvent(payload) {
  return fetchJson(
    "/api/events",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    "No se pudo crear el evento."
  );
}

export async function updateEvent(eventId, payload) {
  return fetchJson(
    `/api/events/${eventId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    "No se pudo actualizar el evento."
  );
}

export async function deleteEvent(eventId) {
  return fetchJson(
    `/api/events/${eventId}`,
    {
      method: "DELETE"
    },
    "No se pudo eliminar el evento."
  );
}

export async function openEventAttendancePin(eventId, payload) {
  return fetchJson(
    `/api/events/${eventId}/attendance/pin`,
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    "No se pudo abrir el PIN de asistencia."
  );
}

export async function closeEventAttendancePin(eventId) {
  return fetchJson(
    `/api/events/${eventId}/attendance/pin`,
    {
      method: "DELETE"
    },
    "No se pudo cerrar el PIN de asistencia."
  );
}

export async function checkInToEvent(eventId, payload) {
  return fetchJson(
    `/api/events/${eventId}/attendance/check-in`,
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    "No se pudo registrar la asistencia."
  );
}

export async function cancelEventAttendance(eventId, attendanceId) {
  return fetchJson(
    `/api/events/${eventId}/attendance/${attendanceId}`,
    {
      method: "DELETE"
    },
    "No se pudo anular la asistencia."
  );
}
