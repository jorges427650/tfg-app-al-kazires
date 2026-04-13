/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/utils/merchGalleryImage.js
 * Modulo principal: src/merch
 * Rol del fichero: Archivo de soporte del dominio merch frontend. Participa en la implementacion actual de merch gallery image.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/utils/imageEncoding.js
 *
 * Puntos de entrada / bloques principales:
 * - validateMerchGalleryImageFile()
 * - createMerchGalleryImageDataUrl()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { encodeCanvasToOptimizedDataUrl, loadImageFromFile } from "../../shared/utils/imageEncoding.js";

const MERCH_GALLERY_ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MERCH_GALLERY_MAX_FILE_BYTES = 5 * 1024 * 1024;
const MERCH_GALLERY_OUTPUT_WIDTH = 840;
const MERCH_GALLERY_OUTPUT_HEIGHT = 1080;
const MERCH_GALLERY_OUTPUT_MAX_BYTES = 320 * 1024;

export function validateMerchGalleryImageFile(file) {
  if (!file) {
    return "Selecciona una imagen valida.";
  }

  if (!MERCH_GALLERY_ACCEPTED_TYPES.includes(file.type)) {
    return "La imagen debe estar en JPG, PNG o WebP.";
  }

  if (file.size > MERCH_GALLERY_MAX_FILE_BYTES) {
    return "La imagen supera el tamano maximo permitido de 5 MB.";
  }

  return null;
}

export async function createMerchGalleryImageDataUrl(file) {
  let image = null;

  try {
    image = await loadImageFromFile(file);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("No se ha podido preparar la imagen de la prenda.");
    }

    const targetAspectRatio = MERCH_GALLERY_OUTPUT_WIDTH / MERCH_GALLERY_OUTPUT_HEIGHT;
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

    canvas.width = MERCH_GALLERY_OUTPUT_WIDTH;
    canvas.height = MERCH_GALLERY_OUTPUT_HEIGHT;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.fillStyle = "#f6f1e8";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      MERCH_GALLERY_OUTPUT_WIDTH,
      MERCH_GALLERY_OUTPUT_HEIGHT
    );

    return encodeCanvasToOptimizedDataUrl(canvas, {
      targetMaxBytes: MERCH_GALLERY_OUTPUT_MAX_BYTES
    });
  } finally {
    if (image && typeof image.close === "function") {
      image.close();
    }
  }
}
