/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/media/imageReference.js
 * Modulo principal: server/media
 * Rol del fichero: Archivo de soporte del dominio proyecto. Participa en la implementacion actual de image reference.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - normalizeOptionalImageReference()
 * - isImageDataUrl()
 * - isManagedImageReference()
 * - isAllowedManagedImageReference()
 * - buildOptionalManagedImageReferenceSchema()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { z } from "zod";
import { appConfig } from "../config/env.js";

const SUPPORTED_IMAGE_DATA_URL_PATTERN = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i;

function stripInternalUrlDecorators(value) {
  if (typeof value !== "string") {
    return value;
  }

  try {
    const appOrigin = new URL(appConfig.appUrl).origin;

    if (value.startsWith("/")) {
      return new URL(value, appConfig.appUrl).pathname;
    }

    const parsedUrl = new URL(value);

    if (parsedUrl.origin !== appOrigin) {
      return value;
    }

    return parsedUrl.pathname;
  } catch {
    return value;
  }
}

export function normalizeOptionalImageReference(value) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();

  if (!trimmed.length) {
    return null;
  }

  if (SUPPORTED_IMAGE_DATA_URL_PATTERN.test(trimmed)) {
    return trimmed;
  }

  return stripInternalUrlDecorators(trimmed);
}

export function isImageDataUrl(value) {
  return typeof value === "string" && SUPPORTED_IMAGE_DATA_URL_PATTERN.test(value.trim());
}

export function appendImageReferenceVersion(imageReference, versionSource) {
  const normalizedImageReference = normalizeOptionalImageReference(imageReference);

  if (!normalizedImageReference || isImageDataUrl(normalizedImageReference)) {
    return normalizedImageReference;
  }

  const resolvedVersionSource =
    versionSource instanceof Date ? versionSource : new Date(versionSource ?? null);
  const version = Number.isNaN(resolvedVersionSource.getTime()) ? null : resolvedVersionSource.getTime();

  if (!version) {
    return normalizedImageReference;
  }

  try {
    if (normalizedImageReference.startsWith("/")) {
      const url = new URL(normalizedImageReference, "http://local.app");
      url.searchParams.set("v", String(version));
      return `${url.pathname}${url.search}`;
    }

    const url = new URL(normalizedImageReference);
    url.searchParams.set("v", String(version));
    return url.toString();
  } catch {
    return normalizedImageReference;
  }
}

export function isManagedImageReference(value) {
  const normalizedValue = normalizeOptionalImageReference(value);

  if (!normalizedValue || isImageDataUrl(normalizedValue)) {
    return false;
  }

  return (
    normalizedValue === appConfig.mediaPublicBaseUrl ||
    normalizedValue.startsWith(`${appConfig.mediaPublicBaseUrl}/`)
  );
}

export function isAllowedManagedImageReference(value) {
  const normalizedValue = normalizeOptionalImageReference(value);

  if (!normalizedValue) {
    return false;
  }

  return isImageDataUrl(normalizedValue) || isManagedImageReference(normalizedValue);
}

export function buildOptionalManagedImageReferenceSchema({ invalidMessage, maxLength, tooLargeMessage }) {
  return z.preprocess(
    (value) => normalizeOptionalImageReference(value),
    z
      .string()
      .trim()
      .refine(isAllowedManagedImageReference, {
        message: invalidMessage
      })
      .max(maxLength, tooLargeMessage)
      .nullable()
  );
}
