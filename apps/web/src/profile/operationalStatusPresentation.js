/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/profile/operationalStatusPresentation.js
 * Modulo principal: src/profile
 * Rol del fichero: Archivo de soporte del dominio profile frontend. Participa en la implementacion actual de operational status presentation.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - formatOperationalStatusLabel()
 * - OPERATIONAL_STATUS_OPTIONS
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
const operationalStatusLabels = {
  ACTIVE: "Activo",
  PAUSED: "En pausa",
  INACTIVE: "No operativo"
};

export const OPERATIONAL_STATUS_OPTIONS = [
  { value: "ACTIVE", label: operationalStatusLabels.ACTIVE },
  { value: "PAUSED", label: operationalStatusLabels.PAUSED },
  { value: "INACTIVE", label: operationalStatusLabels.INACTIVE }
];

export function formatOperationalStatusLabel(operationalStatusCode) {
  const normalizedCode = String(operationalStatusCode ?? "")
    .trim()
    .toUpperCase();

  return operationalStatusLabels[normalizedCode] ?? "Sin definir";
}
