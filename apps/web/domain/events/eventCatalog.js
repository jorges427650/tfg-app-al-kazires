/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/domain/events/eventCatalog.js
 * Modulo principal: domain/events
 * Rol del fichero: Archivo de soporte del dominio dominio compartido de eventos. Participa en la implementacion actual de event catalog.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - getEventTypeLabel()
 * - getDefaultCoinRewardForEventType()
 * - EVENT_TYPES
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export const EVENT_TYPES = [
  { code: "REUNION_SABADO", label: "Reunion sabado", defaultCoinReward: 100 },
  { code: "ACAMPADA", label: "Acampada", defaultCoinReward: 140 },
  { code: "CAMPAMENTO", label: "Campamento", defaultCoinReward: 120 },
  { code: "FORMACION", label: "Formacion", defaultCoinReward: 110 },
  { code: "ACTIVIDAD_REGIONAL", label: "Actividad regional", defaultCoinReward: 130 },
  { code: "ACTIVIDAD_NACIONAL", label: "Actividad nacional", defaultCoinReward: 160 },
  { code: "OTRA", label: "Otra actividad", defaultCoinReward: 100 }
];

const eventTypeMap = Object.fromEntries(EVENT_TYPES.map((eventType) => [eventType.code, eventType]));

export function getEventTypeLabel(eventTypeCode) {
  return eventTypeMap[eventTypeCode]?.label ?? eventTypeCode;
}

export function getDefaultCoinRewardForEventType(eventTypeCode) {
  return eventTypeMap[eventTypeCode]?.defaultCoinReward ?? 100;
}
