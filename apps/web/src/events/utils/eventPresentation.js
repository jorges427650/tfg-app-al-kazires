/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/utils/eventPresentation.js
 * Modulo principal: src/events
 * Rol del fichero: Archivo de soporte del dominio events frontend. Participa en la implementacion actual de event presentation.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - isMultiDayEvent()
 * - formatEventDateRange()
 * - formatEventDayLabel()
 * - formatEventDateTimeLabel()
 * - formatEventTimeRange()
 * - getEventLifecycle()
 * - getEventRelativeBadge()
 * - getEventAudienceLabel()
 * - matchesEventSearch()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import {
  differenceInCalendarDays,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isToday,
  isTomorrow,
  isWithinInterval
} from "date-fns";
import { es } from "date-fns/locale";

function parseEventDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isMultiDayEvent(startsAt, endsAt) {
  const startDate = parseEventDate(startsAt);
  const endDate = parseEventDate(endsAt);

  if (!startDate || !endDate) {
    return false;
  }

  return !isSameDay(startDate, endDate);
}

export function formatEventDateRange(startsAt, endsAt) {
  const startDate = parseEventDate(startsAt);
  const endDate = parseEventDate(endsAt);

  if (!startDate || !endDate) {
    return "Fecha pendiente";
  }

  if (isSameDay(startDate, endDate)) {
    return `${format(startDate, "EEEE, d 'de' MMMM", { locale: es })} · ${format(startDate, "HH:mm")} a ${format(endDate, "HH:mm")}`;
  }

  return `Del ${format(startDate, "EEEE, d 'de' MMMM 'a las' HH:mm", { locale: es })} al ${format(endDate, "EEEE, d 'de' MMMM 'a las' HH:mm", { locale: es })}`;
}

export function formatEventDayLabel(startsAt) {
  const startDate = parseEventDate(startsAt);

  if (!startDate) {
    return "Fecha pendiente";
  }

  return format(startDate, "EEEE, d 'de' MMMM", { locale: es });
}

export function formatEventDateTimeLabel(value) {
  const date = parseEventDate(value);

  if (!date) {
    return "Fecha pendiente";
  }

  return format(date, "EEEE, d 'de' MMMM '·' HH:mm", { locale: es });
}

export function formatEventTimeRange(startsAt, endsAt) {
  const startDate = parseEventDate(startsAt);
  const endDate = parseEventDate(endsAt);

  if (!startDate || !endDate) {
    return "Hora pendiente";
  }

  if (isSameDay(startDate, endDate)) {
    return `${format(startDate, "HH:mm")} - ${format(endDate, "HH:mm")}`;
  }

  return `${format(startDate, "EEE HH:mm", { locale: es })} -> ${format(endDate, "EEE HH:mm", { locale: es })}`;
}

export function getEventLifecycle(startsAt, endsAt, now = new Date()) {
  const startDate = parseEventDate(startsAt);
  const endDate = parseEventDate(endsAt);

  if (!startDate || !endDate) {
    return {
      tone: "muted",
      label: "Sin fecha valida"
    };
  }

  if (isWithinInterval(now, { start: startDate, end: endDate })) {
    return {
      tone: "live",
      label: "En curso"
    };
  }

  if (isBefore(now, startDate)) {
    return {
      tone: "upcoming",
      label: "Proximo"
    };
  }

  if (isAfter(now, endDate)) {
    return {
      tone: "closed",
      label: "Pasado"
    };
  }

  return {
    tone: "muted",
    label: "Pendiente"
  };
}

export function getEventRelativeBadge(startsAt, endsAt, now = new Date()) {
  const startDate = parseEventDate(startsAt);
  const endDate = parseEventDate(endsAt);

  if (!startDate || !endDate) {
    return "Sin fecha";
  }

  if (isWithinInterval(now, { start: startDate, end: endDate })) {
    return "En curso";
  }

  if (isToday(startDate)) {
    return "Hoy";
  }

  if (isTomorrow(startDate)) {
    return "Manana";
  }

  if (isBefore(now, startDate)) {
    const daysUntil = differenceInCalendarDays(startDate, now);
    return daysUntil <= 1 ? "Pronto" : `En ${daysUntil} dias`;
  }

  return "Pasado";
}

export function getEventAudienceLabel(item) {
  return item.sectionScope ? item.sectionScopeLabel : "Grupo";
}

export function matchesEventSearch(item, searchTerm) {
  const normalizedSearch = String(searchTerm ?? "").trim().toLowerCase();

  if (!normalizedSearch.length) {
    return true;
  }

  const haystack = [
    item.title,
    item.shortDescription,
    item.longDescription,
    item.locationText,
    item.sectionScopeLabel,
    item.eventTypeLabel
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(normalizedSearch);
}
