/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/components/EventsRealtimeBridge.jsx
 * Modulo principal: src/events
 * Rol del fichero: Componente React reutilizable del dominio events frontend. Encapsula la UI y la interaccion principal asociada a events realtime bridge.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - EventsRealtimeBridge()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

function supportsEventSource() {
  return typeof window !== "undefined" && typeof window.EventSource !== "undefined";
}

export function EventsRealtimeBridge({ enabled }) {
  const queryClient = useQueryClient();
  const lastVersionRef = useRef(null);

  useEffect(() => {
    if (!enabled || !supportsEventSource()) {
      return undefined;
    }

    const source = new EventSource("/api/events/stream");

    function readVersion(event) {
      try {
        const payload = JSON.parse(event.data ?? "{}");
        const nextVersion = Number(payload.version ?? 0);

        return Number.isNaN(nextVersion) ? null : nextVersion;
      } catch {
        return null;
      }
    }

    function handleReady(event) {
      const nextVersion = readVersion(event);

      if (nextVersion !== null) {
        lastVersionRef.current = nextVersion;
      }
    }

    function handleVersionEvent(event) {
      const nextVersion = readVersion(event);

      if (nextVersion === null || nextVersion === lastVersionRef.current) {
        return;
      }

      lastVersionRef.current = nextVersion;
      void queryClient.invalidateQueries({ queryKey: ["events"] });
    }

    source.addEventListener("ready", handleReady);
    source.addEventListener("events-changed", handleVersionEvent);

    return () => {
      source.removeEventListener("ready", handleReady);
      source.removeEventListener("events-changed", handleVersionEvent);
      source.close();
    };
  }, [enabled, queryClient]);

  return null;
}
