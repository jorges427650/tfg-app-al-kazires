/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/components/ProfilePhotoCropper.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a profile photo cropper.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/utils/profilePhoto.js
 *
 * Puntos de entrada / bloques principales:
 * - ProfilePhotoCropper()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { createCroppedProfilePhotoDataUrl } from "../utils/profilePhoto.js";

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.05;

export function ProfilePhotoCropper({ source, onCancel, onConfirm }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const dialogRef = useRef(null);
  const cancelButtonRef = useRef(null);

  const handleCropComplete = useCallback((_croppedArea, nextCroppedAreaPixels) => {
    setCroppedAreaPixels(nextCroppedAreaPixels);
  }, []);
  const isCropReady = Boolean(croppedAreaPixels);

  useEffect(() => {
    const dialogElement = dialogRef.current;
    const previousActiveElement = document.activeElement;

    cancelButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape" && !isSaving) {
        event.preventDefault();
        onCancel();
        return;
      }

      if (event.key !== "Tab" || !dialogElement) {
        return;
      }

      const focusableElements = Array.from(
        dialogElement.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => !element.hasAttribute("disabled"));

      if (!focusableElements.length) {
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }

      if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    dialogElement?.addEventListener("keydown", handleKeyDown);

    return () => {
      dialogElement?.removeEventListener("keydown", handleKeyDown);

      if (previousActiveElement instanceof HTMLElement) {
        previousActiveElement.focus();
      }
    };
  }, [isSaving, onCancel]);

  async function handleConfirm() {
    if (!croppedAreaPixels) {
      setError("Ajusta la foto antes de continuar.");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const dataUrl = await createCroppedProfilePhotoDataUrl(source, croppedAreaPixels);
      await Promise.resolve(onConfirm(dataUrl));
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "No se ha podido recortar la foto.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="cropper-dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="cropper-title">
      <div
        ref={dialogRef}
        className="cropper-dialog"
        aria-describedby={error ? "cropper-description cropper-error" : "cropper-description"}
      >
        <div className="cropper-dialog-copy">
          <p className="eyebrow">Foto de perfil</p>
          <h2 id="cropper-title" className="cropper-dialog-title">
            Ajusta el encuadre
          </h2>
          <p id="cropper-description" className="cropper-dialog-text">
            Centra tu cara o la parte principal de la imagen. La foto final se guardara cuadrada y optimizada.
          </p>
        </div>

        <div className="cropper-stage">
          <Cropper
            image={source}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            objectFit="cover"
            minZoom={MIN_ZOOM}
            maxZoom={MAX_ZOOM}
            onCropChange={setCrop}
            onCropComplete={handleCropComplete}
            onZoomChange={setZoom}
          />
        </div>

        <label className="cropper-slider-row" htmlFor="cropper-zoom">
          <span>Zoom</span>
          <input
            id="cropper-zoom"
            type="range"
            min={String(MIN_ZOOM)}
            max={String(MAX_ZOOM)}
            step={String(ZOOM_STEP)}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
          />
        </label>

        {error ? (
          <p id="cropper-error" className="field-error">
            {error}
          </p>
        ) : null}

        <div className="cropper-actions">
          <button
            ref={cancelButtonRef}
            type="button"
            className="button button-secondary"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="button button-primary"
            onClick={handleConfirm}
            disabled={isSaving || !isCropReady}
          >
            {isSaving ? "Guardando foto..." : isCropReady ? "Usar esta foto" : "Preparando foto..."}
          </button>
        </div>
      </div>
    </div>
  );
}
