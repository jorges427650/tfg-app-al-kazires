/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/shared/identityNormalization.js
 * Modulo principal: server/auth/shared
 * Rol del fichero: Archivo de soporte del dominio proyecto. Participa en la implementacion actual de identity normalization.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - normalizeWhitespace()
 * - normalizeEmailAddress()
 * - normalizePersonName()
 * - normalizeSectionCode()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
const NAME_CONNECTORS = new Set([
  "da",
  "das",
  "de",
  "del",
  "di",
  "do",
  "dos",
  "e",
  "el",
  "i",
  "la",
  "las",
  "los",
  "van",
  "von",
  "y"
]);

const SECTION_CODE_ALIASES = new Map([
  ["castor", "castores"],
  ["castores", "castores"],
  ["lobato", "lobatos"],
  ["lobatos", "lobatos"],
  ["manada", "lobatos"],
  ["scout", "scouts"],
  ["scouts", "scouts"],
  ["esculta", "escultas"],
  ["escultas", "escultas"],
  ["rover", "rovers"],
  ["rovers", "rovers"],
  ["kraal", "kraal"],
  ["intendencia", "intendencia"],
  ["apoyo", "apoyo"]
]);

export function normalizeWhitespace(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeEmailAddress(value) {
  return normalizeWhitespace(value).toLowerCase();
}

function stripDiacritics(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function capitalizeToken(token, tokenIndex) {
  const normalizedToken = token.toLocaleLowerCase("es-ES");

  if (tokenIndex > 0 && NAME_CONNECTORS.has(normalizedToken)) {
    return normalizedToken;
  }

  return normalizedToken.replace(/(^|[-'])\p{L}/gu, (letter) => letter.toLocaleUpperCase("es-ES"));
}

export function normalizePersonName(value) {
  const normalized = normalizeWhitespace(value);

  if (!normalized) {
    return "";
  }

  return normalized
    .split(" ")
    .map((token, tokenIndex) => capitalizeToken(token, tokenIndex))
    .join(" ");
}

export function normalizeSectionCode(value) {
  const normalized = normalizeWhitespace(value);

  if (!normalized) {
    return "";
  }

  const lookupKey = stripDiacritics(normalized)
    .toLowerCase()
    .replace(/[_-]+/g, " ");

  return SECTION_CODE_ALIASES.get(lookupKey) ?? lookupKey.replace(/\s+/g, "_");
}
