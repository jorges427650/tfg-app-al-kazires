/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/media/readableImageReference.js
 * Modulo principal: server/media
 * Rol del fichero: Resuelve referencias de imagen servibles por HTTP antes de exponerlas a la app.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-19
 *
 * Referencias directas:
 * - apps/web/server/media/imageReference.js
 * - apps/web/server/media/mediaStorage.js
 *
 * Puntos de entrada / bloques principales:
 * - resolveReadableImageReference()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { promises as fs } from "node:fs";
import {
  appendImageReferenceVersion,
  isManagedImageReference,
  normalizeOptionalImageReference
} from "./imageReference.js";
import { findManagedMediaFilePath } from "./mediaStorage.js";

export async function resolveReadableImageReference(imageReference, versionSource) {
  const normalizedImageReference = normalizeOptionalImageReference(imageReference);

  if (!normalizedImageReference) {
    return null;
  }

  if (isManagedImageReference(normalizedImageReference)) {
    const imageFilePath = await findManagedMediaFilePath(normalizedImageReference);

    if (!imageFilePath) {
      return null;
    }

    try {
      const imageStat = await fs.stat(imageFilePath);
      return appendImageReferenceVersion(normalizedImageReference, imageStat.mtime);
    } catch {
      return null;
    }
  }

  return appendImageReferenceVersion(normalizedImageReference, versionSource);
}
