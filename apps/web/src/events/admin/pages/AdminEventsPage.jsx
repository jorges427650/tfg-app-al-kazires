/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/admin/pages/AdminEventsPage.jsx
 * Modulo principal: src/events/admin
 * Rol del fichero: Pantalla React del dominio events frontend. Presenta la ruta o vista operativa asociada a admin events page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/events/eventCatalog.js
 * - apps/web/src/shared/components/Glyphs.jsx
 * - apps/web/src/events/hooks/useDeleteEventMutation.js
 * - apps/web/src/events/hooks/useEventsQuery.js
 * - apps/web/src/events/utils/eventPresentation.js
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePagedCollection.js
 * - apps/web/src/shared/hooks/usePageMetadata.js
 *
 * Puntos de entrada / bloques principales:
 * - AdminEventsPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Fragment, useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths
} from "date-fns";
import { es } from "date-fns/locale";
import { Link } from "react-router-dom";
import { EVENT_TYPES, getEventTypeLabel } from "../../eventCatalog.js";
import {
  EditGlyph,
  PlusGlyph,
  RefreshGlyph,
  SearchGlyph,
  TrashGlyph
} from "../../../shared/components/Glyphs.jsx";
import { useDeleteEventMutation } from "../../hooks/useDeleteEventMutation.js";
import { useEventsQuery } from "../../hooks/useEventsQuery.js";
import {
  formatEventDayLabel,
  formatEventTimeRange,
  getEventLifecycle,
  matchesEventSearch
} from "../../utils/eventPresentation.js";
import { StatusNotice } from "../../../shared/components/StatusNotice.jsx";
import { usePagedCollection } from "../../../shared/hooks/usePagedCollection.js";
import { usePageMetadata } from "../../../shared/hooks/usePageMetadata.js";
import { useStatusFeedback } from "../../../shared/hooks/useStatusFeedback.js";

const EVENT_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "Todos los estados" },
  { value: "scheduled", label: "Programados" },
  { value: "draft", label: "Borradores" },
  { value: "live", label: "En curso" },
  { value: "closed", label: "Pasados" }
];
const ROWS_PER_PAGE_OPTIONS = [10, 25, 50];
const CALENDAR_WEEKDAY_LABELS = ["L", "M", "X", "J", "V", "S", "D"];

function getEventTimestamp(value, fallback = Number.POSITIVE_INFINITY) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date.getTime();
}

function formatEventDayNumber(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "?";
  }

  return format(date, "d", { locale: es });
}

function matchesEventStatusFilter(item, filterValue) {
  const lifecycle = getEventLifecycle(item.startsAt, item.endsAt).tone;

  if (filterValue === "scheduled") {
    return lifecycle !== "closed";
  }

  if (filterValue === "draft") {
    return !item.isPublished;
  }

  if (filterValue === "live") {
    return lifecycle === "live";
  }

  if (filterValue === "closed") {
    return lifecycle === "closed";
  }

  return true;
}

function sortEventsForPanel(items) {
  return [...items].sort((leftItem, rightItem) => {
    const leftLifecycle = getEventLifecycle(leftItem.startsAt, leftItem.endsAt).tone;
    const rightLifecycle = getEventLifecycle(rightItem.startsAt, rightItem.endsAt).tone;
    const leftTimestamp = getEventTimestamp(leftItem.startsAt);
    const rightTimestamp = getEventTimestamp(rightItem.startsAt);
    const leftClosed = leftLifecycle === "closed";
    const rightClosed = rightLifecycle === "closed";

    if (leftClosed !== rightClosed) {
      return leftClosed ? 1 : -1;
    }

    if (leftClosed && rightClosed) {
      return rightTimestamp - leftTimestamp;
    }

    return leftTimestamp - rightTimestamp;
  });
}

function getEventLifecycleClassName(item) {
  const lifecycle = getEventLifecycle(item.startsAt, item.endsAt).tone;

  if (lifecycle === "live") {
    return "status-pill status-pill-live";
  }

  if (lifecycle === "closed") {
    return "status-pill status-pill-closed";
  }

  return "status-pill status-pill-upcoming";
}

function getScopeLabel(item) {
  return item.sectionScopeLabel || "Grupo";
}

export function AdminEventsPage() {
  const eventsQuery = useEventsQuery();
  const deleteEventMutation = useDeleteEventMutation();
  const { status, setStatus } = useStatusFeedback({
    flashKey: "adminEventsStatus"
  });
  const [searchValue, setSearchValue] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("all");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("all");
  const [calendarMonth, setCalendarMonth] = useState(() => startOfMonth(new Date()));
  const items = eventsQuery.data ?? [];
  const now = Date.now();
  const eventSummary = useMemo(() => {
    const scheduled = [];
    let publishedCount = 0;
    let draftCount = 0;

    for (const item of items) {
      if (item.isPublished) {
        publishedCount += 1;
      } else {
        draftCount += 1;
      }

      if (getEventLifecycle(item.startsAt, item.endsAt).tone !== "closed") {
        scheduled.push(item);
      }
    }

    return {
      scheduledItems: sortEventsForPanel(scheduled),
      publishedCount,
      draftCount
    };
  }, [items]);
  const filteredItems = useMemo(
    () =>
      sortEventsForPanel(
        items.filter((item) => {
          const matchesSearch = matchesEventSearch(item, searchValue);
          const matchesStatus = matchesEventStatusFilter(item, selectedStatusFilter);
          const matchesType =
            selectedTypeFilter === "all" || String(item.eventType ?? "") === selectedTypeFilter;

          return matchesSearch && matchesStatus && matchesType;
        })
      ),
    [items, searchValue, selectedStatusFilter, selectedTypeFilter]
  );
  const {
    currentPage,
    pagedItems,
    rowsPerPage,
    setCurrentPage,
    setRowsPerPage,
    totalPages
  } = usePagedCollection(filteredItems, {
    initialRowsPerPage: 10,
    resetDependencies: [searchValue, selectedStatusFilter, selectedTypeFilter]
  });
  const calendarDays = useMemo(() => {
    const startDate = startOfWeek(startOfMonth(calendarMonth), {
      weekStartsOn: 1
    });
    const endDate = endOfWeek(endOfMonth(calendarMonth), {
      weekStartsOn: 1
    });

    return eachDayOfInterval({
      start: startDate,
      end: endDate
    });
  }, [calendarMonth]);
  const calendarSnapshot = useMemo(() => {
    const eventsByDay = new Map();
    let monthEventsCount = 0;

    for (const item of items) {
      const startsAt = new Date(item.startsAt);

      if (Number.isNaN(startsAt.getTime())) {
        continue;
      }

      const dateKey = format(startsAt, "yyyy-MM-dd");
      const currentItems = eventsByDay.get(dateKey) ?? [];
      currentItems.push(item);
      eventsByDay.set(dateKey, currentItems);

      if (isSameMonth(startsAt, calendarMonth)) {
        monthEventsCount += 1;
      }
    }

    return {
      eventsByDay,
      monthEventsCount
    };
  }, [calendarMonth, items]);
  const nextUpcomingItem =
    eventSummary.scheduledItems.find((item) => getEventTimestamp(item.endsAt, 0) >= now) ?? null;

  async function handleDeleteEvent(item) {
    const confirmed = window.confirm(
      `Eliminar el evento ${item.title}? Esta accion no se puede deshacer.`
    );

    if (!confirmed) {
      return;
    }

    try {
      const result = await deleteEventMutation.mutateAsync(item.eventId);
      setStatus({
        tone: "success",
        message: result.message
      });
    } catch (mutationError) {
      setStatus({
        tone: "warning",
        message: mutationError instanceof Error ? mutationError.message : "No se pudo eliminar el evento."
      });
    }
  }

  usePageMetadata({
    title: "Panel eventos",
    description: "Listado administrativo de eventos, calendario rapido y acceso directo a la creacion."
  });

  return (
    <section className="admin-events-page" aria-labelledby="admin-events-title">
      {status ? <StatusNotice tone={status.tone}>{status.message}</StatusNotice> : null}

      <div className="admin-events-overview-grid">
        <section className="admin-events-summary-card" aria-labelledby="admin-events-title">
          <p className="eyebrow">Eventos</p>
          <h1 id="admin-events-title">Panel de eventos</h1>

          <div className="admin-events-summary-grid">
            <article className="admin-events-summary-stat">
              <span className="admin-events-summary-label">Programados</span>
              <strong>{eventsQuery.isLoading ? "..." : eventSummary.scheduledItems.length}</strong>
            </article>
            <article className="admin-events-summary-stat">
              <span className="admin-events-summary-label">Publicados</span>
              <strong>{eventsQuery.isLoading ? "..." : eventSummary.publishedCount}</strong>
            </article>
            <article className="admin-events-summary-stat">
              <span className="admin-events-summary-label">Borradores</span>
              <strong>{eventsQuery.isLoading ? "..." : eventSummary.draftCount}</strong>
            </article>
          </div>

          <p className="admin-events-summary-note">
            {nextUpcomingItem
              ? `Siguiente: ${nextUpcomingItem.title}`
              : "No hay un proximo evento programado ahora mismo."}
          </p>
        </section>

        <section className="admin-events-calendar-card" aria-labelledby="admin-events-calendar-title">
          <div className="admin-events-calendar-head">
            <div>
              <p className="eyebrow">Calendario</p>
              <h2 id="admin-events-calendar-title">
                {format(calendarMonth, "MMMM yyyy", { locale: es })}
              </h2>
            </div>

            <div className="admin-events-calendar-actions">
              <button
                className="admin-events-calendar-button"
                type="button"
                onClick={() => setCalendarMonth((currentMonth) => subMonths(currentMonth, 1))}
                aria-label="Mes anterior"
              >
                {"<"}
              </button>
              <button
                className="admin-events-calendar-button"
                type="button"
                onClick={() => setCalendarMonth(startOfMonth(new Date()))}
              >
                Hoy
              </button>
              <button
                className="admin-events-calendar-button"
                type="button"
                onClick={() => setCalendarMonth((currentMonth) => addMonths(currentMonth, 1))}
                aria-label="Mes siguiente"
              >
                {">"}
              </button>
            </div>
          </div>

          <div className="admin-events-calendar-grid">
            {CALENDAR_WEEKDAY_LABELS.map((weekdayLabel) => (
              <span key={weekdayLabel} className="admin-events-calendar-weekday">
                {weekdayLabel}
              </span>
            ))}

            {calendarDays.map((day) => {
              const dateKey = format(day, "yyyy-MM-dd");
              const dayItems = calendarSnapshot.eventsByDay.get(dateKey) ?? [];
              const isCurrentMonth = isSameMonth(day, calendarMonth);
              const isCurrentDay = isToday(day);

              return (
                <div
                  key={dateKey}
                  className={
                    isCurrentDay
                      ? isCurrentMonth
                        ? "admin-events-calendar-day admin-events-calendar-day-today"
                        : "admin-events-calendar-day admin-events-calendar-day-outside admin-events-calendar-day-today"
                      : isCurrentMonth
                        ? "admin-events-calendar-day"
                        : "admin-events-calendar-day admin-events-calendar-day-outside"
                  }
                >
                  <span className="admin-events-calendar-day-number">{format(day, "d")}</span>
                  {dayItems.length ? (
                    <span className="admin-events-calendar-day-count">{dayItems.length}</span>
                  ) : null}
                </div>
              );
            })}
          </div>

          <p className="admin-events-calendar-note">
            {eventsQuery.isLoading ? "Cargando..." : `${calendarSnapshot.monthEventsCount} eventos en este mes`}
          </p>
        </section>
      </div>

      <div className="admin-users-toolbar admin-events-toolbar">
        <div className="admin-events-filter-grid">
          <div className="field-group admin-users-search-field">
            <label className="field-label" htmlFor="admin-events-search">
              Buscar
            </label>
            <div className="field-shell">
              <span className="field-icon">
                <SearchGlyph />
              </span>
              <input
                id="admin-events-search"
                className="field-input"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Nombre, lugar o tipo"
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="admin-events-status-filter">
              Estado
            </label>
            <div className="field-shell">
              <select
                id="admin-events-status-filter"
                className="field-input field-input-plain"
                value={selectedStatusFilter}
                onChange={(event) => setSelectedStatusFilter(event.target.value)}
              >
                {EVENT_STATUS_FILTER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="admin-events-type-filter">
              Tipo
            </label>
            <div className="field-shell">
              <select
                id="admin-events-type-filter"
                className="field-input field-input-plain"
                value={selectedTypeFilter}
                onChange={(event) => setSelectedTypeFilter(event.target.value)}
              >
                <option value="all">Todos los tipos</option>
                {EVENT_TYPES.map((eventType) => (
                  <option key={eventType.code} value={eventType.code}>
                    {eventType.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="admin-users-toolbar-actions">
          <Link className="button admin-toolbar-button admin-toolbar-button-primary" to="/panel/eventos/nuevo">
            <span className="admin-toolbar-button-icon" aria-hidden="true">
              <PlusGlyph />
            </span>
            <span className="admin-toolbar-button-label">Anadir evento</span>
          </Link>
          <button
            className="button admin-toolbar-button admin-toolbar-button-secondary"
            type="button"
            onClick={() => void eventsQuery.refetch()}
            disabled={eventsQuery.isFetching}
          >
            <span className="admin-toolbar-button-icon" aria-hidden="true">
              <RefreshGlyph />
            </span>
            <span className="admin-toolbar-button-label">
              {eventsQuery.isFetching ? "Actualizando..." : "Recargar"}
            </span>
          </button>
        </div>
      </div>

      <div className="event-studio-section-head admin-users-directory-head">
        <div>
          <p className="eyebrow">Listado</p>
          <h2>Eventos programados</h2>
        </div>
        <span className="tag">
          {filteredItems.length} visibles{filteredItems.length !== items.length ? ` de ${items.length}` : ""}
        </span>
      </div>

      {eventsQuery.isLoading ? <p className="empty-state-copy">Cargando eventos...</p> : null}

      {eventsQuery.isError ? (
        <StatusNotice tone="warning">
          {eventsQuery.error instanceof Error ? eventsQuery.error.message : "No se pudieron recuperar los eventos."}
        </StatusNotice>
      ) : null}

      {!eventsQuery.isLoading && !filteredItems.length ? (
        <div className="admin-empty-state">
          <p className="empty-state-title">No hay eventos para este filtro</p>
          <p className="empty-state-copy">
            Ajusta la busqueda o los filtros para volver a ver la agenda completa.
          </p>
        </div>
      ) : null}

      {!eventsQuery.isLoading && filteredItems.length ? (
        <div className="admin-users-table-shell">
          <table className="data-table admin-users-table admin-events-table">
            <thead>
              <tr>
                <th scope="col">Evento</th>
                <th scope="col">Fecha</th>
                <th scope="col">Estado</th>
                <th scope="col">Tipo</th>
                <th scope="col">Alcance</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pagedItems.map((item) => {
                const isDeletingItem =
                  deleteEventMutation.isPending && deleteEventMutation.variables === item.eventId;
                const lifecycle = getEventLifecycle(item.startsAt, item.endsAt);

                return (
                  <Fragment key={item.eventId}>
                    <tr className="admin-users-table-row">
                      <td>
                        <div className="admin-users-user-cell admin-events-title-cell">
                          <div className="admin-events-title-badge">
                            {formatEventDayNumber(item.startsAt)}
                          </div>

                          <div className="admin-users-user-copy">
                            <Link className="admin-users-user-name admin-events-title-link" to={`/eventos/${item.eventId}`}>
                              {item.title}
                            </Link>
                            <span className="admin-users-user-note">
                              {item.locationText || item.shortDescription || "Sin ubicacion definida"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-cell-stack">
                          <span>{formatEventDayLabel(item.startsAt)}</span>
                          <span className="admin-users-cell-note">
                            {formatEventTimeRange(item.startsAt, item.endsAt)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-cell-stack">
                          <span className={getEventLifecycleClassName(item)}>{lifecycle.label}</span>
                          <span className="admin-users-cell-note">
                            {item.isPublished ? "Publicado" : "Borrador"}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-cell-stack">
                          <span>{item.eventTypeLabel || getEventTypeLabel(item.eventType)}</span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-cell-stack">
                          <span>{getScopeLabel(item)}</span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-action-row">
                          <Link
                            className="admin-users-icon-button"
                            aria-label={`Editar ${item.title}`}
                            to={`/panel/eventos/${item.eventId}/editar`}
                          >
                            <EditGlyph />
                          </Link>
                          <button
                            className="admin-users-icon-button admin-users-icon-button-danger"
                            type="button"
                            aria-label={`Eliminar ${item.title}`}
                            onClick={() => void handleDeleteEvent(item)}
                            disabled={isDeletingItem}
                          >
                            <TrashGlyph />
                          </button>
                        </div>
                      </td>
                    </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table>

          <div className="admin-users-table-footer">
            <div className="admin-users-table-footer-meta">
              <label className="admin-users-rows-label" htmlFor="admin-events-rows-per-page">
                Filas por pagina
              </label>
              <select
                id="admin-events-rows-per-page"
                className="admin-users-rows-select"
                value={rowsPerPage}
                onChange={(event) => setRowsPerPage(Number(event.target.value) || 10)}
              >
                {ROWS_PER_PAGE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span className="admin-users-footer-count">{filteredItems.length} resultados</span>
            </div>

            <div className="admin-users-pagination" aria-label="Paginacion de eventos">
              <button
                className="admin-users-page-button"
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
              >
                Anterior
              </button>
              <button className="admin-users-page-button admin-users-page-button-active" type="button">
                {currentPage}
              </button>
              <button
                className="admin-users-page-button"
                type="button"
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                disabled={currentPage === totalPages}
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
