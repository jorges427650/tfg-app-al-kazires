/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/hooks/useStatusFeedback.js
 * Modulo principal: src/shared
 * Rol del fichero: Hook especializado del dominio shared frontend. Encapsula estado, queries o mutaciones relacionadas con use status feedback.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - useStatusFeedback()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export function useStatusFeedback({ flashKey = null, successTimeoutMs = 2600 } = {}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!status || status.tone !== "success") {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setStatus(null);
    }, successTimeoutMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [status, successTimeoutMs]);

  useEffect(() => {
    if (!flashKey) {
      return;
    }

    const flashStatus = location.state?.[flashKey] ?? null;

    if (!flashStatus) {
      return;
    }

    setStatus(flashStatus);
    navigate(location.pathname, {
      replace: true,
      state: null
    });
  }, [flashKey, location.pathname, location.state, navigate]);

  return {
    status,
    setStatus,
    clearStatus: () => setStatus(null)
  };
}
