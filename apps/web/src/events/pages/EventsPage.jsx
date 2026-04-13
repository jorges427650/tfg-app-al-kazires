/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/pages/EventsPage.jsx
 * Modulo principal: src/events
 * Rol del fichero: Pantalla React del dominio events frontend. Presenta la ruta o vista operativa asociada a events page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/app/adminViewMode.js
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/shared/auth/roleAccess.js
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePageMetadata.js
 * - apps/web/src/events/components/EventEditorForm.jsx
 * - apps/web/src/shared/components/Glyphs.jsx
 * - apps/web/src/events/eventCatalog.js
 *
 * Puntos de entrada / bloques principales:
 * - EventsPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { isAdminViewingAsUser } from "../../app/adminViewMode.js";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import {
  ADMIN_PANEL_ROLE_CODES,
  EVENT_MANAGER_ROLE_CODES,
  hasAnyRole
} from "../../shared/auth/roleAccess.js";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";
import { usePageMetadata } from "../../shared/hooks/usePageMetadata.js";
import { EventEditorForm } from "../components/EventEditorForm.jsx";
import {
  CalendarGlyph,
  ClockGlyph,
  CloseGlyph,
  EditGlyph,
  FilterGlyph,
  MapPinGlyph,
  MoreGlyph,
  PlusGlyph,
  SearchGlyph,
  TrashGlyph
} from "../../shared/components/Glyphs.jsx";
import { EVENT_TYPES } from "../eventCatalog.js";
import { useDeleteEventMutation } from "../hooks/useDeleteEventMutation.js";
import { useEventsQuery } from "../hooks/useEventsQuery.js";
import { useUpdateEventMutation } from "../hooks/useUpdateEventMutation.js";
import {
  formatEventDayLabel,
  formatEventTimeRange,
  getEventAudienceLabel,
  getEventLifecycle,
  getEventRelativeBadge,
  matchesEventSearch
} from "../utils/eventPresentation.js";

const STATUS_TABS = [
  { key: "upcoming", label: "Activos" },
  { key: "past", label: "Pasados" }
];

const EVENT_TYPE_FILTER_LABELS = {
  REUNION_SABADO: "Reuniones",
  ACAMPADA: "Acampadas",
  CAMPAMENTO: "Campamentos",
  FORMACION: "Formacion",
  ACTIVIDAD_REGIONAL: "Regionales",
  ACTIVIDAD_NACIONAL: "Nacionales",
  OTRA: "Otras"
};

function getTypeFilterLabel(eventType) {
  return EVENT_TYPE_FILTER_LABELS[eventType.code] ?? eventType.label;
}

function EventFactRow({ icon, children }) {
  return (
    <li className="event-fact-row">
      <span className="event-fact-icon" aria-hidden="true">
        {icon}
      </span>
      <span>{children}</span>
    </li>
  );
}

function stripImageUrlSearch(imageUrl) {
  if (typeof imageUrl !== "string" || !imageUrl.includes("?")) {
    return imageUrl;
  }

  if (imageUrl.startsWith("/")) {
    try {
      const parsedUrl = new URL(imageUrl, "http://local.app");
      return parsedUrl.pathname;
    } catch {
      return imageUrl.split("?")[0];
    }
  }

  try {
    const parsedUrl = new URL(imageUrl);
    parsedUrl.search = "";
    return parsedUrl.toString();
  } catch {
    return imageUrl.split("?")[0];
  }
}

function getFocusableElements(container) {
  if (!(container instanceof HTMLElement)) {
    return [];
  }

  return Array.from(
    container.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((element) => !element.hasAttribute("aria-hidden"));
}

function EventCardMedia({ coverImageUrl, eventTypeLabel }) {
  const imageRef = useRef(null);
  const [resolvedCoverImageUrl, setResolvedCoverImageUrl] = useState(coverImageUrl ?? "");
  const [coverLoaded, setCoverLoaded] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    setResolvedCoverImageUrl(coverImageUrl ?? "");
    setCoverLoaded(false);
    setCoverFailed(false);
  }, [coverImageUrl]);

  useEffect(() => {
    const imageElement = imageRef.current;

    if (!resolvedCoverImageUrl || !imageElement) {
      return;
    }

    if (imageElement.complete && imageElement.naturalWidth > 0) {
      setCoverLoaded(true);
      setCoverFailed(false);
    }
  }, [resolvedCoverImageUrl]);

  return (
    <>
      {resolvedCoverImageUrl && !coverFailed ? (
        <img
          ref={imageRef}
          className={coverLoaded ? "event-card-media-image event-card-media-loaded" : "event-card-media-image"}
          src={resolvedCoverImageUrl}
          alt=""
          loading="lazy"
          fetchPriority="low"
          decoding="async"
          width="1440"
          height="810"
          sizes="(max-width: 767px) 100vw, (max-width: 1180px) 50vw, 33vw"
          onLoad={() => {
            setCoverLoaded(true);
            setCoverFailed(false);
          }}
          onError={() => {
            const fallbackCoverImageUrl = stripImageUrlSearch(resolvedCoverImageUrl);

            if (fallbackCoverImageUrl && fallbackCoverImageUrl !== resolvedCoverImageUrl) {
              setResolvedCoverImageUrl(fallbackCoverImageUrl);
              setCoverLoaded(false);
              setCoverFailed(false);
              return;
            }

            setCoverFailed(true);
            setCoverLoaded(false);
          }}
        />
      ) : null}

      {!resolvedCoverImageUrl || coverFailed || !coverLoaded ? (
        <div className="event-card-media-placeholder">
          <span>{eventTypeLabel}</span>
        </div>
      ) : null}
    </>
  );
}

function EventModalShell({ titleId, onClose, children }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialogElement = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    const previousActiveElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogElement) {
        return;
      }

      const focusableElements = getFocusableElements(dialogElement);

      if (!focusableElements.length) {
        event.preventDefault();
        dialogElement.focus();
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

    const frameId = window.requestAnimationFrame(() => {
      const focusableElements = getFocusableElements(dialogElement);

      if (focusableElements.length) {
        focusableElements[0].focus();
        return;
      }

      dialogElement?.focus();
    });

    dialogElement?.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frameId);
      document.body.style.overflow = previousOverflow;
      dialogElement?.removeEventListener("keydown", handleKeyDown);

      if (previousActiveElement instanceof HTMLElement && previousActiveElement.isConnected) {
        previousActiveElement.focus();
      }
    };
  }, [onClose]);

  return (
    <div
      className="event-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        ref={dialogRef}
        className="event-modal-shell"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        {children}
      </section>
    </div>
  );
}

function EventActionMenu({ item, isOpen, onOpen, onClose, onEdit, onDelete }) {
  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  const actionItemRefs = useRef([]);
  const menuId = `event-card-actions-${item.eventId}`;

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const actionItems = actionItemRefs.current.filter(Boolean);

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        onClose();
      }
    }

    function handleFocusIn(event) {
      if (!menuRef.current?.contains(event.target)) {
        onClose();
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        triggerRef.current?.focus();
        onClose();
        return;
      }

      if (!actionItems.length || !menuRef.current?.contains(document.activeElement)) {
        return;
      }

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const currentIndex = actionItems.indexOf(document.activeElement);
        const step = event.key === "ArrowDown" ? 1 : -1;
        const nextIndex = currentIndex === -1 ? 0 : (currentIndex + step + actionItems.length) % actionItems.length;
        actionItems[nextIndex]?.focus();
      }

      if (event.key === "Home") {
        event.preventDefault();
        actionItems[0]?.focus();
      }

      if (event.key === "End") {
        event.preventDefault();
        actionItems[actionItems.length - 1]?.focus();
      }
    }

    const frameId = window.requestAnimationFrame(() => {
      actionItems[0]?.focus();
    });

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("focusin", handleFocusIn);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frameId);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("focusin", handleFocusIn);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div className="event-card-action-menu" ref={menuRef}>
      <button
        ref={triggerRef}
        className={isOpen ? "event-card-action-trigger event-card-action-trigger-active" : "event-card-action-trigger"}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        aria-label={`Abrir acciones para ${item.title}`}
        onClick={() => {
          if (isOpen) {
            onClose();
            return;
          }

          onOpen();
        }}
      >
        <MoreGlyph />
      </button>

      {isOpen ? (
        <div id={menuId} className="event-card-action-dropdown" role="group" aria-label={`Acciones sobre ${item.title}`}>
          <button
            ref={(element) => {
              actionItemRefs.current[0] = element;
            }}
            className="event-card-action-item"
            type="button"
            onClick={() => {
              onClose();
              triggerRef.current?.focus();
              onEdit(item);
            }}
          >
            <EditGlyph />
            <span>Editar</span>
          </button>

          <button
            ref={(element) => {
              actionItemRefs.current[1] = element;
            }}
            className="event-card-action-item event-card-action-item-danger"
            type="button"
            onClick={() => {
              onClose();
              triggerRef.current?.focus();
              onDelete(item);
            }}
          >
            <TrashGlyph />
            <span>Eliminar</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

function EventCard({
  item,
  canManageEvents,
  isMenuOpen,
  onOpenMenu,
  onCloseMenu,
  onEdit,
  onDelete
}) {
  return (
    <article className="event-card-v2">
      <div className="event-card-floating-topbar">
        <div className="event-card-floating-badges">
          <span className="event-card-date-badge">{getEventRelativeBadge(item.startsAt, item.endsAt)}</span>
          {!item.isPublished ? <span className="event-card-draft-badge">Borrador</span> : null}
        </div>

        {canManageEvents ? (
          <EventActionMenu
            item={item}
            isOpen={isMenuOpen}
            onOpen={onOpenMenu}
            onClose={onCloseMenu}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ) : null}
      </div>

      <Link className="event-card-link" to={`/eventos/${item.eventId}`}>
        <div className="event-card-media-shell">
          <EventCardMedia
            key={item.coverImageUrl ?? `${item.eventId}-placeholder`}
            coverImageUrl={item.coverImageUrl}
            eventTypeLabel={item.eventTypeLabel}
          />

          <span className="event-card-audience-badge">{getEventAudienceLabel(item)}</span>
        </div>

        <div className="event-card-body event-card-body-v2">
          <h3>{item.title}</h3>

          <ul className="event-fact-list">
            <EventFactRow icon={<CalendarGlyph />}>{formatEventDayLabel(item.startsAt)}</EventFactRow>
            <EventFactRow icon={<ClockGlyph />}>{formatEventTimeRange(item.startsAt, item.endsAt)}</EventFactRow>
            <EventFactRow icon={<MapPinGlyph />}>{item.locationText}</EventFactRow>
          </ul>
        </div>
      </Link>
    </article>
  );
}

function EventEditDialog({ item, pending, status, onClose, onSubmit }) {
  return (
    <EventModalShell titleId="event-edit-dialog-title" onClose={onClose}>
      <div className="event-modal-header">
        <div>
          <p className="eyebrow">Eventos</p>
          <h2 id="event-edit-dialog-title">Editar evento</h2>
        </div>

        <button className="event-modal-close-button" type="button" onClick={onClose} aria-label="Cerrar edicion">
          <CloseGlyph />
        </button>
      </div>

      <p className="event-modal-copy">
        Ajusta la informacion del evento y confirma los cambios cuando lo tengas listo.
      </p>

      {status ? <StatusNotice tone={status.tone}>{status.message}</StatusNotice> : null}

      <EventEditorForm
        initialEvent={item}
        mode="edit"
        formIdPrefix={`event-edit-${item.eventId}`}
        pending={pending}
        submitLabel="Confirmar cambios"
        onCancel={onClose}
        onSubmit={onSubmit}
      />
    </EventModalShell>
  );
}

function EventDeleteDialog({ item, pending, status, onClose, onConfirm }) {
  return (
    <EventModalShell titleId="event-delete-dialog-title" onClose={onClose}>
      <div className="event-modal-header">
        <div>
          <p className="eyebrow">Eventos</p>
          <h2 id="event-delete-dialog-title">Eliminar evento</h2>
        </div>

        <button className="event-modal-close-button" type="button" onClick={onClose} aria-label="Cerrar confirmacion">
          <CloseGlyph />
        </button>
      </div>

      <p className="event-modal-copy">
        Vas a eliminar <strong>{item.title}</strong>. Esta accion no se puede deshacer.
      </p>

      {status ? <StatusNotice tone={status.tone}>{status.message}</StatusNotice> : null}

      <div className="event-delete-summary">
        <p className="event-delete-summary-label">Fecha</p>
        <p className="event-delete-summary-value">{formatEventDayLabel(item.startsAt)}</p>
        <p className="event-delete-summary-label">Lugar</p>
        <p className="event-delete-summary-value">{item.locationText}</p>
      </div>

      <div className="action-row">
        <button className="button button-secondary" type="button" onClick={onClose} disabled={pending}>
          Cancelar
        </button>
        <button className="button button-danger" type="button" onClick={onConfirm} disabled={pending}>
          {pending ? "Eliminando..." : "Confirmar eliminacion"}
        </button>
      </div>
    </EventModalShell>
  );
}

export function EventsPage() {
  const { session } = useAuth();
  const { data, isLoading, isError, error, isFetching, refetch } = useEventsQuery();
  const updateEventMutation = useUpdateEventMutation();
  const deleteEventMutation = useDeleteEventMutation();
  const [statusTab, setStatusTab] = useState("upcoming");
  const [eventTypeFilter, setEventTypeFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [openActionMenuEventId, setOpenActionMenuEventId] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingEvent, setDeletingEvent] = useState(null);
  const [pageStatus, setPageStatus] = useState(null);
  const [editorStatus, setEditorStatus] = useState(null);
  const [deleteStatus, setDeleteStatus] = useState(null);
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const items = data ?? [];
  const roleCodes = session?.roleCodes ?? [];
  const isAdminUser = hasAnyRole(roleCodes, ADMIN_PANEL_ROLE_CODES);
  const canManageEvents =
    hasAnyRole(roleCodes, EVENT_MANAGER_ROLE_CODES) && !isAdminViewingAsUser(isAdminUser);
  const liveOrUpcomingItems = items.filter((item) => getEventLifecycle(item.startsAt, item.endsAt).tone !== "closed");
  const pastItems = items.filter((item) => getEventLifecycle(item.startsAt, item.endsAt).tone === "closed");
  const sourceItems = statusTab === "past" ? pastItems : liveOrUpcomingItems;
  const filterItems = EVENT_TYPES.filter((eventType) => items.some((item) => item.eventType === eventType.code));
  const filteredItems = sourceItems.filter((item) => {
    const matchesType = eventTypeFilter === "all" || item.eventType === eventTypeFilter;
    return matchesType && matchesEventSearch(item, deferredSearchTerm);
  });
  const hasActiveFilters = eventTypeFilter !== "all" || searchTerm.trim().length > 0;

  useEffect(() => {
    if (!pageStatus || pageStatus.tone !== "success") {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setPageStatus(null);
    }, 2600);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [pageStatus]);

  usePageMetadata({
    title: "Eventos",
    description: "Agenda interna del grupo con una vista principal inspirada en la experiencia movil de la app."
  });

  function handleFilterAction() {
    if (hasActiveFilters) {
      setEventTypeFilter("all");
      setSearchTerm("");
      return;
    }

    void refetch();
  }

  function openEditorForEvent(item) {
    setEditorStatus(null);
    setDeleteStatus(null);
    setEditingEvent(item);
    setDeletingEvent(null);
    setOpenActionMenuEventId(null);
  }

  function openDeleteForEvent(item) {
    setDeleteStatus(null);
    setEditorStatus(null);
    setDeletingEvent(item);
    setEditingEvent(null);
    setOpenActionMenuEventId(null);
  }

  function closeEditor() {
    setEditingEvent(null);
    setEditorStatus(null);
  }

  function closeDeleteDialog() {
    setDeletingEvent(null);
    setDeleteStatus(null);
  }

  async function handleUpdateEvent(payload) {
    if (!editingEvent) {
      return;
    }

    try {
      const result = await updateEventMutation.mutateAsync({
        eventId: editingEvent.eventId,
        payload
      });

      setPageStatus({
        tone: "success",
        message: result.message
      });
      closeEditor();
    } catch (mutationError) {
      const normalizedError =
        mutationError instanceof Error ? mutationError : new Error("No se pudo actualizar el evento.");

      setEditorStatus({
        tone: "warning",
        message: normalizedError.message
      });

      throw normalizedError;
    }
  }

  async function handleDeleteEvent() {
    if (!deletingEvent) {
      return;
    }

    try {
      const result = await deleteEventMutation.mutateAsync(deletingEvent.eventId);

      setPageStatus({
        tone: "success",
        message: result.message
      });
      closeDeleteDialog();
    } catch (mutationError) {
      setDeleteStatus({
        tone: "warning",
        message: mutationError instanceof Error ? mutationError.message : "No se pudo eliminar el evento."
      });
    }
  }

  return (
    <section className="events-screen" aria-labelledby="events-page-title">
      <header className="events-screen-header">
        <div>
          <h1 id="events-page-title">Eventos</h1>
        </div>

        {canManageEvents ? (
          <Link className="button button-primary events-create-inline-button" to="/panel/eventos/nuevo">
            <span className="events-create-inline-copy">
              <span className="events-create-inline-kicker">Agenda</span>
              <span className="events-create-inline-label">Crear evento</span>
            </span>
            <span className="events-create-inline-icon" aria-hidden="true">
              <PlusGlyph />
            </span>
          </Link>
        ) : null}
      </header>

      {pageStatus ? <StatusNotice tone={pageStatus.tone}>{pageStatus.message}</StatusNotice> : null}

      <div className="events-tab-strip" role="group" aria-label="Filtrar eventos por estado">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            aria-pressed={statusTab === tab.key}
            className={statusTab === tab.key ? "events-tab-button events-tab-button-active" : "events-tab-button"}
            onClick={() => setStatusTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="events-toolbar">
        <label className="events-search-shell" htmlFor="events-search">
          <span className="event-toolbar-icon" aria-hidden="true">
            <SearchGlyph />
          </span>
          <span className="sr-only">Buscar eventos</span>
          <input
            id="events-search"
            className="events-search-input"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Buscar eventos..."
          />
        </label>

        <button
          type="button"
          className="events-toolbar-button"
          onClick={handleFilterAction}
          disabled={isFetching && !hasActiveFilters}
          aria-label={hasActiveFilters ? "Limpiar filtros" : "Actualizar eventos"}
          title={hasActiveFilters ? "Limpiar filtros" : "Actualizar eventos"}
        >
          <FilterGlyph />
        </button>
      </div>

      <div className="events-filter-strip" role="group" aria-label="Filtrar eventos por tipo">
        <button
          type="button"
          aria-pressed={eventTypeFilter === "all"}
          className={eventTypeFilter === "all" ? "events-filter-pill events-filter-pill-active" : "events-filter-pill"}
          onClick={() => setEventTypeFilter("all")}
        >
          Todos
        </button>

        {filterItems.map((eventType) => (
          <button
            key={eventType.code}
            type="button"
            aria-pressed={eventTypeFilter === eventType.code}
            className={
              eventTypeFilter === eventType.code
                ? "events-filter-pill events-filter-pill-active"
                : "events-filter-pill"
            }
            onClick={() => setEventTypeFilter(eventType.code)}
          >
            {getTypeFilterLabel(eventType)}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {isLoading
          ? "Cargando eventos."
          : `${filteredItems.length} ${filteredItems.length === 1 ? "evento disponible" : "eventos disponibles"} en la vista ${
              statusTab === "past" ? "pasados" : "activos"
            }.`}
      </p>

      {isError ? (
        <StatusNotice tone="warning">
          {error instanceof Error ? error.message : "No se pudieron cargar los eventos."}
        </StatusNotice>
      ) : null}

      {isLoading ? <p className="empty-state-copy">Cargando agenda real del grupo...</p> : null}

      {!isLoading && !filteredItems.length ? (
        <div className="events-empty-state">
          <p className="empty-state-title">
            {statusTab === "past"
              ? "No hay eventos pasados para este filtro"
              : "No hay eventos activos para este filtro"}
          </p>
          <p className="empty-state-copy">
            {canManageEvents
              ? "Ajusta la busqueda o crea el primer evento desde el panel si necesitas poblar la agenda."
              : "Ajusta la busqueda o revisa la agenda mas adelante para ver nuevos eventos publicados."}
          </p>
        </div>
      ) : null}

      {!isLoading && filteredItems.length ? (
        <div className="event-card-grid event-card-grid-v2">
          {filteredItems.map((item) => (
            <EventCard
              key={item.eventId}
              item={item}
              canManageEvents={canManageEvents}
              isMenuOpen={openActionMenuEventId === item.eventId}
              onOpenMenu={() => setOpenActionMenuEventId(item.eventId)}
              onCloseMenu={() => setOpenActionMenuEventId((currentEventId) => (currentEventId === item.eventId ? null : currentEventId))}
              onEdit={openEditorForEvent}
              onDelete={openDeleteForEvent}
            />
          ))}
        </div>
      ) : null}

      {canManageEvents ? (
        <Link className="events-create-fab" to="/panel/eventos/nuevo" aria-label="Crear evento">
          <PlusGlyph />
        </Link>
      ) : null}

      {editingEvent ? (
        <EventEditDialog
          item={editingEvent}
          pending={updateEventMutation.isPending}
          status={editorStatus}
          onClose={closeEditor}
          onSubmit={handleUpdateEvent}
        />
      ) : null}

      {deletingEvent ? (
        <EventDeleteDialog
          item={deletingEvent}
          pending={deleteEventMutation.isPending}
          status={deleteStatus}
          onClose={closeDeleteDialog}
          onConfirm={handleDeleteEvent}
        />
      ) : null}
    </section>
  );
}
