/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/utils/profileBanner.js
 * Modulo principal: src/auth
 * Rol del fichero: Archivo de soporte del dominio auth frontend. Participa en la implementacion actual de profile banner.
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
 * - validateProfileBannerFile()
 * - createCroppedProfileBannerDataUrl()
 * - createProfileBannerDataUrl()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import {
  PROFILE_BANNER_MAX_FILE_BYTES,
  PROFILE_BANNER_OUTPUT_HEIGHT,
  PROFILE_BANNER_OUTPUT_MAX_BYTES,
  PROFILE_BANNER_OUTPUT_WIDTH
} from "../authPolicy.js";
import { encodeCanvasToOptimizedDataUrl, loadImageFromSource } from "../../shared/utils/imageEncoding.js";

const ACCEPTED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function drawProfileBannerCrop(context, image, sourceX, sourceY, sourceWidth, sourceHeight) {
  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    PROFILE_BANNER_OUTPUT_WIDTH,
    PROFILE_BANNER_OUTPUT_HEIGHT
  );
}

export function validateProfileBannerFile(file) {
  if (!file) {
    return "Selecciona una imagen válida.";
  }

  if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
    return "El banner debe estar en JPG, PNG o WebP.";
  }

  if (file.size > PROFILE_BANNER_MAX_FILE_BYTES) {
    return "El banner supera el tamano maximo permitido de 5 MB.";
  }

  return null;
}

export async function createCroppedProfileBannerDataUrl(imageSource, cropAreaPixels) {
  const image = await loadImageFromSource(imageSource);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("No se ha podido preparar el banner.");
  }

  canvas.width = PROFILE_BANNER_OUTPUT_WIDTH;
  canvas.height = PROFILE_BANNER_OUTPUT_HEIGHT;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.fillStyle = "#120d0b";
  context.fillRect(0, 0, canvas.width, canvas.height);

  drawProfileBannerCrop(
    context,
    image,
    cropAreaPixels.x,
    cropAreaPixels.y,
    cropAreaPixels.width,
    cropAreaPixels.height
  );

  return encodeCanvasToOptimizedDataUrl(canvas, {
    targetMaxBytes: PROFILE_BANNER_OUTPUT_MAX_BYTES
  });
}

export async function createProfileBannerDataUrl(file) {
  const source = URL.createObjectURL(file);

  try {
    const image = await loadImageFromSource(source);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("No se ha podido preparar el banner.");
    }

    const targetAspectRatio = PROFILE_BANNER_OUTPUT_WIDTH / PROFILE_BANNER_OUTPUT_HEIGHT;
    const sourceAspectRatio = image.width / image.height;

    let sourceX = 0;
    let sourceY = 0;
    let sourceWidth = image.width;
    let sourceHeight = image.height;

    if (sourceAspectRatio > targetAspectRatio) {
      sourceWidth = image.height * targetAspectRatio;
      sourceX = Math.max(0, (image.width - sourceWidth) / 2);
    } else {
      sourceHeight = image.width / targetAspectRatio;
      sourceY = Math.max(0, (image.height - sourceHeight) / 2);
    }

    canvas.width = PROFILE_BANNER_OUTPUT_WIDTH;
    canvas.height = PROFILE_BANNER_OUTPUT_HEIGHT;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.fillStyle = "#120d0b";
    context.fillRect(0, 0, canvas.width, canvas.height);

    drawProfileBannerCrop(context, image, sourceX, sourceY, sourceWidth, sourceHeight);

    return encodeCanvasToOptimizedDataUrl(canvas, {
      targetMaxBytes: PROFILE_BANNER_OUTPUT_MAX_BYTES
    });
  } finally {
    URL.revokeObjectURL(source);
  }
}
