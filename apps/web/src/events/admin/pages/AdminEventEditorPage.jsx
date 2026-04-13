/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/admin/pages/AdminEventEditorPage.jsx
 * Modulo principal: src/events/admin
 * Rol del fichero: Pantalla React del dominio events frontend. Presenta la ruta o vista operativa asociada a admin event editor page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/events/components/EventEditorForm.jsx
 * - apps/web/src/events/hooks/useCreateEventMutation.js
 * - apps/web/src/events/hooks/useEventDetailQuery.js
 * - apps/web/src/events/hooks/useUpdateEventMutation.js
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePageMetadata.js
 * - apps/web/src/shared/hooks/useStatusFeedback.js
 *
 * Puntos de entrada / bloques principales:
 * - AdminEventEditorPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link, useNavigate, useParams } from "react-router-dom";
import { EventEditorForm } from "../../components/EventEditorForm.jsx";
import { useCreateEventMutation } from "../../hooks/useCreateEventMutation.js";
import { useEventDetailQuery } from "../../hooks/useEventDetailQuery.js";
import { useUpdateEventMutation } from "../../hooks/useUpdateEventMutation.js";
import { StatusNotice } from "../../../shared/components/StatusNotice.jsx";
import { usePageMetadata } from "../../../shared/hooks/usePageMetadata.js";
import { useStatusFeedback } from "../../../shared/hooks/useStatusFeedback.js";

export function AdminEventEditorPage() {
  const navigate = useNavigate();
  const { eventId = "" } = useParams();
  const isEditMode = Boolean(eventId);
  const createEventMutation = useCreateEventMutation();
  const updateEventMutation = useUpdateEventMutation();
  const eventDetailQuery = useEventDetailQuery(eventId);
  const { status, setStatus } = useStatusFeedback();
  const initialEvent = isEditMode ? eventDetailQuery.data ?? null : null;
  const isPending = createEventMutation.isPending || updateEventMutation.isPending;

  async function handleSubmit(payload) {
    try {
      const result = isEditMode
        ? await updateEventMutation.mutateAsync({
            eventId,
            payload
          })
        : await createEventMutation.mutateAsync(payload);

      navigate("/panel/eventos", {
        replace: false,
        state: {
          adminEventsStatus: {
            tone: "success",
            message: result.message
          }
        }
      });

      return result;
    } catch (mutationError) {
      const normalizedError =
        mutationError instanceof Error
          ? mutationError
          : new Error(isEditMode ? "No se pudo actualizar el evento." : "No se pudo crear el evento.");

      setStatus({
        tone: "warning",
        message: normalizedError.message
      });

      throw normalizedError;
    }
  }

  usePageMetadata({
    title: isEditMode ? "Editar evento" : "Anadir evento",
    description: isEditMode
      ? "Edicion administrativa de un evento ya existente."
      : "Creacion administrativa de un nuevo evento."
  });

  if (isEditMode && eventDetailQuery.isLoading) {
    return (
      <section className="admin-event-editor-page" aria-labelledby="admin-event-editor-title">
        <div className="admin-events-composer-head">
          <div>
            <p className="eyebrow">Eventos</p>
            <h1 id="admin-event-editor-title">Cargando evento...</h1>
          </div>
          <Link className="button button-secondary" to="/panel/eventos">
            Volver al listado
          </Link>
        </div>
      </section>
    );
  }

  if (isEditMode && (eventDetailQuery.isError || !initialEvent)) {
    return (
      <section className="admin-event-editor-page" aria-labelledby="admin-event-editor-title">
        <div className="admin-events-composer-head">
          <div>
            <p className="eyebrow">Eventos</p>
            <h1 id="admin-event-editor-title">No hemos podido abrir este evento</h1>
          </div>
          <Link className="button button-secondary" to="/panel/eventos">
            Volver al listado
          </Link>
        </div>

        <StatusNotice tone="warning">
          {eventDetailQuery.error instanceof Error
            ? eventDetailQuery.error.message
            : "El evento no esta disponible para editarlo ahora mismo."}
        </StatusNotice>
      </section>
    );
  }

  return (
    <section className="admin-event-editor-page" aria-labelledby="admin-event-editor-title">
      <div className="admin-events-composer-head">
        <div>
          <p className="eyebrow">Eventos</p>
          <h1 id="admin-event-editor-title">{isEditMode ? "Editar evento" : "Anadir evento"}</h1>
        </div>
        <Link className="button button-secondary" to="/panel/eventos">
          Volver al listado
        </Link>
      </div>

      {status ? <StatusNotice tone={status.tone}>{status.message}</StatusNotice> : null}

      <section className="event-studio-section admin-event-editor-shell">
        <EventEditorForm
          initialEvent={initialEvent}
          mode={isEditMode ? "edit" : "create"}
          pending={isPending}
          submitLabel={isEditMode ? "Guardar cambios" : "Crear evento"}
          formIdPrefix={isEditMode ? "admin-event-edit" : "admin-event-create"}
          onCancel={() => navigate("/panel/eventos")}
          onSubmit={handleSubmit}
        />
      </section>
    </section>
  );
}
