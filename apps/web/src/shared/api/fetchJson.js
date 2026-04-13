/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/api/fetchJson.js
 * Modulo principal: src/shared
 * Rol del fichero: Adaptador HTTP comun del frontend. Normaliza peticiones fetch con cookies same-origin, cabeceras de seguridad, parseo de payload y errores de dominio.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - GET content-type
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
function isBodyEmpty(body) {
  return body == null;
}

function isJsonRequestBody(body) {
  if (isBodyEmpty(body)) {
    return false;
  }

  if (
    body instanceof FormData ||
    body instanceof Blob ||
    body instanceof URLSearchParams ||
    body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body)
  ) {
    return false;
  }

  return true;
}

function createRequestHeaders(method, body, headers) {
  const requestHeaders = new Headers(headers ?? {});
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", "application/json");
  }

  if (isMutation && !requestHeaders.has("X-AKZ-Request")) {
    requestHeaders.set("X-AKZ-Request", "spa");
  }

  if (isJsonRequestBody(body) && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  return requestHeaders;
}

async function readResponsePayload(response) {
  if (response.status === 204 || response.status === 205) {
    return null;
  }

  const contentType = String(response.headers.get("content-type") ?? "").toLowerCase();

  if (contentType.includes("application/json")) {
    return response.json().catch(() => null);
  }

  const text = await response.text().catch(() => "");
  return text.trim().length ? { message: text } : null;
}

export async function fetchJson(input, init = {}, fallbackMessage = "No se pudo completar la solicitud.") {
  const method = String(init.method ?? "GET").toUpperCase();
  const response = await fetch(input, {
    ...init,
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers: createRequestHeaders(method, init.body, init.headers)
  });

  const result = await readResponsePayload(response);

  if (response.ok) {
    return result;
  }

  const error = new Error(result?.message ?? fallbackMessage);
  error.code = result?.code;
  error.fieldErrors = result?.fieldErrors ?? {};
  error.status = response.status;
  throw error;
}
