/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/utils/eventCoverImage.js
 * Modulo principal: src/events
 * Rol del fichero: Archivo de soporte del dominio events frontend. Participa en la implementacion actual de event cover image.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/utils/imageEncoding.js
 *
 * Puntos de entrada / bloques principales:
 * - validateEventCoverFile()
 * - createEventCoverDataUrl()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { encodeCanvasToOptimizedDataUrl, loadImageFromFile } from "../../shared/utils/imageEncoding.js";

const EVENT_COVER_ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const EVENT_COVER_MAX_FILE_BYTES = 5 * 1024 * 1024;
const EVENT_COVER_OUTPUT_WIDTH = 1440;
const EVENT_COVER_OUTPUT_HEIGHT = 810;
const EVENT_COVER_OUTPUT_MAX_BYTES = 260 * 1024;

export function validateEventCoverFile(file) {
  if (!file) {
    return "Selecciona una imagen válida.";
  }

  if (!EVENT_COVER_ACCEPTED_TYPES.includes(file.type)) {
    return "La portada debe estar en JPG, PNG o WebP.";
  }

  if (file.size > EVENT_COVER_MAX_FILE_BYTES) {
    return "La portada supera el tamano maximo permitido de 5 MB.";
  }

  return null;
}

export async function createEventCoverDataUrl(file) {
  let image = null;

  try {
    image = await loadImageFromFile(file);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("No se ha podido preparar la portada del evento.");
    }

    const targetAspectRatio = EVENT_COVER_OUTPUT_WIDTH / EVENT_COVER_OUTPUT_HEIGHT;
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

    canvas.width = EVENT_COVER_OUTPUT_WIDTH;
    canvas.height = EVENT_COVER_OUTPUT_HEIGHT;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.fillStyle = "#fffdfa";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      EVENT_COVER_OUTPUT_WIDTH,
      EVENT_COVER_OUTPUT_HEIGHT
    );

    return encodeCanvasToOptimizedDataUrl(canvas, {
      targetMaxBytes: EVENT_COVER_OUTPUT_MAX_BYTES
    });
  } finally {
    if (image && typeof image.close === "function") {
      image.close();
    }
  }
}
