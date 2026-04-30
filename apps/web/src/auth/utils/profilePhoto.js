/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/utils/profilePhoto.js
 * Modulo principal: src/auth
 * Rol del fichero: Archivo de soporte del dominio auth frontend. Participa en la implementacion actual de profile photo.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/authPolicy.js
 * - apps/web/src/shared/utils/imageEncoding.js
 *
 * Puntos de entrada / bloques principales:
 * - validateProfilePhotoFile()
 * - createCroppedProfilePhotoDataUrl()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import {
  PROFILE_PHOTO_MAX_FILE_BYTES,
  PROFILE_PHOTO_OUTPUT_MAX_BYTES,
  PROFILE_PHOTO_OUTPUT_SIZE
} from "../authPolicy.js";
import { encodeCanvasToOptimizedDataUrl, loadImageFromSource } from "../../shared/utils/imageEncoding.js";

const ACCEPTED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateProfilePhotoFile(file) {
  if (!file) {
    return "Selecciona una imagen válida.";
  }

  if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
    return "La foto debe estar en JPG, PNG o WebP.";
  }

  if (file.size > PROFILE_PHOTO_MAX_FILE_BYTES) {
    return "La foto supera el tamano maximo permitido de 5 MB.";
  }

  return null;
}

export async function createCroppedProfilePhotoDataUrl(imageSource, cropAreaPixels) {
  const image = await loadImageFromSource(imageSource);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("No se ha podido preparar la imagen recortada.");
  }

  const outputSize = PROFILE_PHOTO_OUTPUT_SIZE;
  canvas.width = outputSize;
  canvas.height = outputSize;

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, outputSize, outputSize);

  context.drawImage(
    image,
    cropAreaPixels.x,
    cropAreaPixels.y,
    cropAreaPixels.width,
    cropAreaPixels.height,
    0,
    0,
    outputSize,
    outputSize
  );

  return encodeCanvasToOptimizedDataUrl(canvas, {
    targetMaxBytes: PROFILE_PHOTO_OUTPUT_MAX_BYTES
  });
}
