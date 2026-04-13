/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/profile/utils/profileFormatters.js
 * Modulo principal: src/profile
 * Rol del fichero: Archivo de soporte del dominio profile frontend. Participa en la implementacion actual de profile formatters.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - formatBirthDate()
 * - formatJoinDate()
 * - formatCompactDateTime()
 * - formatEventDateLabel()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
function formatDate(value, options, fallbackLabel) {
  if (!value) {
    return fallbackLabel;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return fallbackLabel;
  }

  return new Intl.DateTimeFormat("es-ES", options).format(date);
}

export function formatBirthDate(value) {
  return formatDate(
    value,
    {
      day: "numeric",
      month: "long",
      year: "numeric"
    },
    "Sin fecha"
  );
}

export function formatJoinDate(value) {
  return formatDate(
    value,
    {
      month: "long",
      year: "numeric"
    },
    "Sin registro"
  );
}

export function formatCompactDateTime(value) {
  return formatDate(
    value,
    {
      dateStyle: "medium",
      timeStyle: "short"
    },
    "Sin fecha"
  );
}

export function formatEventDateLabel(startsAt, endsAt) {
  if (!startsAt) {
    return "Fecha pendiente";
  }

  const startDate = new Date(startsAt);

  if (Number.isNaN(startDate.getTime())) {
    return "Fecha pendiente";
  }

  if (!endsAt) {
    return new Intl.DateTimeFormat("es-ES", { dateStyle: "medium" }).format(startDate);
  }

  const endDate = new Date(endsAt);

  if (Number.isNaN(endDate.getTime())) {
    return new Intl.DateTimeFormat("es-ES", { dateStyle: "medium" }).format(startDate);
  }

  return `${new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long"
  }).format(startDate)} - ${new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long"
  }).format(endDate)}`;
}
