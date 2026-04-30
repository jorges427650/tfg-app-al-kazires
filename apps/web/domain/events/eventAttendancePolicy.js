/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/domain/events/eventAttendancePolicy.js
 * Modulo principal: domain/events
 * Rol del fichero: Politica compartida del dominio eventos para duraciones y ventana valida del PIN de asistencia.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-19
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - EVENT_ATTENDANCE_PIN_DURATION_OPTIONS
 * - normalizeEventAttendancePinDurationSeconds()
 * - resolveEventAttendancePinOpenWindow()
 * - resolveEventAttendancePinExpiration()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { TZDate } from "@date-fns/tz";
import { addDays, startOfDay } from "date-fns";

export const EVENT_ATTENDANCE_TIME_ZONE = "Europe/Madrid";
export const EVENT_ATTENDANCE_PIN_DEFAULT_DURATION_SECONDS = 300;
export const EVENT_ATTENDANCE_PIN_DURATION_OPTIONS = Object.freeze([
  Object.freeze({ durationSeconds: 30, label: "30 seg" }),
  Object.freeze({ durationSeconds: 60, label: "1 min" }),
  Object.freeze({ durationSeconds: 180, label: "3 min" }),
  Object.freeze({ durationSeconds: 300, label: "5 min" }),
  Object.freeze({ durationSeconds: 600, label: "10 min" }),
  Object.freeze({ durationSeconds: 900, label: "15 min" })
]);

const EVENT_ATTENDANCE_PIN_ALLOWED_DURATION_SECONDS = new Set(
  EVENT_ATTENDANCE_PIN_DURATION_OPTIONS.map((option) => option.durationSeconds)
);

function parseDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toNativeDate(value) {
  return new Date(value.getTime());
}

function toZonedEventDate(value) {
  const date = parseDate(value);

  if (!date) {
    return null;
  }

  const zonedDate = new TZDate(date, EVENT_ATTENDANCE_TIME_ZONE);
  return Number.isNaN(zonedDate.getTime()) ? null : zonedDate;
}

export function normalizeEventAttendancePinDurationSeconds(value) {
  const durationSeconds = Number(value);
  const roundedDurationSeconds = Math.round(durationSeconds);

  if (
    !Number.isFinite(durationSeconds) ||
    Math.abs(durationSeconds - roundedDurationSeconds) > 0.001 ||
    !EVENT_ATTENDANCE_PIN_ALLOWED_DURATION_SECONDS.has(roundedDurationSeconds)
  ) {
    return null;
  }

  return roundedDurationSeconds;
}

export function resolveEventAttendancePinOpenWindow({ startsAt, now = new Date() } = {}) {
  const eventStart = toZonedEventDate(startsAt);
  const currentDate = toZonedEventDate(now);

  if (!eventStart || !currentDate) {
    return {
      canOpen: false,
      reason: "invalid_event_date",
      opensAt: null,
      closesAt: null,
      timeZone: EVENT_ATTENDANCE_TIME_ZONE
    };
  }

  const opensAt = toNativeDate(startOfDay(eventStart));
  const closesAt = toNativeDate(addDays(eventStart, 1));
  const currentTimestamp = currentDate.getTime();

  if (currentTimestamp < opensAt.getTime()) {
    return {
      canOpen: false,
      reason: "before_activity_day",
      opensAt,
      closesAt,
      timeZone: EVENT_ATTENDANCE_TIME_ZONE
    };
  }

  if (currentTimestamp >= closesAt.getTime()) {
    return {
      canOpen: false,
      reason: "after_activity_window",
      opensAt,
      closesAt,
      timeZone: EVENT_ATTENDANCE_TIME_ZONE
    };
  }

  return {
    canOpen: true,
    reason: "open",
    opensAt,
    closesAt,
    timeZone: EVENT_ATTENDANCE_TIME_ZONE
  };
}

export function resolveEventAttendancePinExpiration({
  startsAt,
  durationSeconds,
  now = new Date()
} = {}) {
  const openedAt = parseDate(now);
  const normalizedDurationSeconds = normalizeEventAttendancePinDurationSeconds(durationSeconds);
  const openWindow = resolveEventAttendancePinOpenWindow({ startsAt, now });

  if (!openedAt || !normalizedDurationSeconds || !openWindow.canOpen || !openWindow.closesAt) {
    return {
      ...openWindow,
      durationSeconds: normalizedDurationSeconds,
      expiresAt: null
    };
  }

  const requestedExpiresAt = new Date(openedAt.getTime() + normalizedDurationSeconds * 1000);
  const expiresAt = new Date(
    Math.min(requestedExpiresAt.getTime(), openWindow.closesAt.getTime())
  );

  return {
    ...openWindow,
    durationSeconds: normalizedDurationSeconds,
    expiresAt
  };
}
