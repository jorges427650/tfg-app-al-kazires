/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/utils/imageEncoding.js
 * Modulo principal: src/shared
 * Rol del fichero: Archivo de soporte del dominio shared frontend. Participa en la implementacion actual de image encoding.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - readFileAsDataUrl()
 * - loadImageFromSource()
 * - loadImageFromFile()
 * - encodeCanvasToOptimizedDataUrl()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
const DEFAULT_QUALITY_STEPS = [0.86, 0.8, 0.74, 0.68, 0.62];

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("No se ha podido leer la imagen seleccionada."));
    reader.readAsDataURL(file);
  });
}

export function loadImageFromSource(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    let settled = false;

    function resolveImage() {
      if (settled) {
        return;
      }

      settled = true;
      resolve(image);
    }

    function rejectImage() {
      if (settled) {
        return;
      }

      settled = true;
      reject(new Error("No se ha podido cargar la imagen seleccionada."));
    }

    image.decoding = "async";
    image.onload = resolveImage;
    image.onerror = rejectImage;
    image.src = source;

    if (image.complete && image.naturalWidth > 0) {
      resolveImage();
      return;
    }

    if (typeof image.decode === "function") {
      image.decode().then(resolveImage).catch(() => {});
    }
  });
}

export async function loadImageFromFile(file) {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file);
    } catch {}
  }

  const source = URL.createObjectURL(file);

  try {
    return await loadImageFromSource(source);
  } finally {
    URL.revokeObjectURL(source);
  }
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("No se ha podido codificar la imagen optimizada."));
    reader.readAsDataURL(blob);
  });
}

async function encodeCanvasCandidate(canvas, mimeType, quality) {
  if (typeof canvas.toBlob === "function") {
    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, mimeType, quality);
    });

    if (blob) {
      return {
        dataUrl: await blobToDataUrl(blob),
        byteLength: blob.size
      };
    }
  }

  const dataUrl = canvas.toDataURL(mimeType, quality);
  const base64Length = dataUrl.slice(dataUrl.indexOf(",") + 1).length;
  const padding = dataUrl.endsWith("==") ? 2 : dataUrl.endsWith("=") ? 1 : 0;

  return {
    dataUrl,
    byteLength: Math.max(0, Math.floor((base64Length * 3) / 4) - padding)
  };
}

export async function encodeCanvasToOptimizedDataUrl(
  canvas,
  {
    targetMaxBytes,
    preferredMimeTypes = ["image/webp", "image/jpeg"],
    qualitySteps = DEFAULT_QUALITY_STEPS
  } = {}
) {
  let bestCandidate = null;

  for (const mimeType of preferredMimeTypes) {
    for (const quality of qualitySteps) {
      const candidate = await encodeCanvasCandidate(canvas, mimeType, quality);

      if (!bestCandidate || candidate.byteLength < bestCandidate.byteLength) {
        bestCandidate = candidate;
      }

      if (!targetMaxBytes || candidate.byteLength <= targetMaxBytes) {
        return candidate.dataUrl;
      }
    }
  }

  return bestCandidate?.dataUrl ?? canvas.toDataURL("image/jpeg", qualitySteps.at(-1) ?? 0.62);
}
