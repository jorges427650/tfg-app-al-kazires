/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/components/ProfileBannerCropper.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a profile banner cropper.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/authPolicy.js
 * - apps/web/src/auth/utils/profileBanner.js
 *
 * Puntos de entrada / bloques principales:
 * - ProfileBannerCropper()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { PROFILE_BANNER_OUTPUT_HEIGHT, PROFILE_BANNER_OUTPUT_WIDTH } from "../authPolicy.js";
import { createCroppedProfileBannerDataUrl } from "../utils/profileBanner.js";

const BANNER_ASPECT_RATIO = PROFILE_BANNER_OUTPUT_WIDTH / PROFILE_BANNER_OUTPUT_HEIGHT;
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.05;

export function ProfileBannerCropper({ source, onCancel, onConfirm }) {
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
      setError("Ajusta el banner antes de continuar.");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const dataUrl = await createCroppedProfileBannerDataUrl(source, croppedAreaPixels);
      await Promise.resolve(onConfirm(dataUrl));
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "No se ha podido recortar el banner.");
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
          <p className="eyebrow">Banner de perfil</p>
          <h2 id="cropper-title" className="cropper-dialog-title">
            Ajusta el encuadre
          </h2>
          <p id="cropper-description" className="cropper-dialog-text">
            Elige la parte principal de la imagen. El banner final se guardara en formato panoramico.
          </p>
        </div>

        <div className="cropper-stage">
          <Cropper
            image={source}
            crop={crop}
            zoom={zoom}
            aspect={BANNER_ASPECT_RATIO}
            cropShape="rect"
            showGrid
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
            {isSaving ? "Guardando banner..." : isCropReady ? "Usar este banner" : "Preparando banner..."}
          </button>
        </div>
      </div>
    </div>
  );
}
