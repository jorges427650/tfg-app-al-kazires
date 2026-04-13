/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/pages/EventDetailPage.jsx
 * Modulo principal: src/events
 * Rol del fichero: Pantalla React del dominio events frontend. Presenta la ruta o vista operativa asociada a event detail page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/app/adminViewMode.js
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/shared/auth/roleAccess.js
 * - apps/web/src/shared/hooks/usePageMetadata.js
 * - apps/web/src/events/components/EventAttendancePanel.jsx
 * - apps/web/src/shared/components/Glyphs.jsx
 * - apps/web/src/events/hooks/useEventDetailQuery.js
 * - apps/web/src/events/utils/eventPresentation.js
 *
 * Puntos de entrada / bloques principales:
 * - EventDetailPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { isAdminViewingAsUser } from "../../app/adminViewMode.js";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import {
  ADMIN_PANEL_ROLE_CODES,
  EVENT_MANAGER_ROLE_CODES,
  hasAnyRole
} from "../../shared/auth/roleAccess.js";
import { usePageMetadata } from "../../shared/hooks/usePageMetadata.js";
import { EventAttendancePanel } from "../components/EventAttendancePanel.jsx";
import {
  CalendarGlyph,
  ChevronLeftGlyph,
  CoinGlyph,
  ClockGlyph,
  MapPinGlyph,
  PlusGlyph
} from "../../shared/components/Glyphs.jsx";
import { useEventDetailQuery } from "../hooks/useEventDetailQuery.js";
import {
  formatEventDateRange,
  formatEventDateTimeLabel,
  formatEventDayLabel,
  formatEventTimeRange,
  getEventAudienceLabel,
  getEventLifecycle,
  getEventRelativeBadge,
  isMultiDayEvent
} from "../utils/eventPresentation.js";

function DetailFact({ icon, label, value }) {
  return (
    <div className="event-detail-fact">
      <span className="event-fact-icon" aria-hidden="true">
        {icon}
      </span>
      <div>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    </div>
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

function EventDetailCover({ coverImageUrl, eventTypeLabel }) {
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
          className={coverLoaded ? "event-detail-cover-image event-detail-cover-loaded" : "event-detail-cover-image"}
          src={resolvedCoverImageUrl}
          alt=""
          loading="eager"
          fetchPriority="high"
          decoding="async"
          width="1440"
          height="810"
          sizes="100vw"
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
        <div className="event-detail-cover-placeholder">
          <span>{eventTypeLabel}</span>
        </div>
      ) : null}
    </>
  );
}

export function EventDetailPage() {
  const { eventId = "" } = useParams();
  const { session } = useAuth();
  const { data: item, isLoading, isError, error } = useEventDetailQuery(eventId);
  const lifecycle = item ? getEventLifecycle(item.startsAt, item.endsAt) : null;
  const roleCodes = session?.roleCodes ?? [];
  const isAdminUser = hasAnyRole(roleCodes, ADMIN_PANEL_ROLE_CODES);
  const canManageEvents =
    hasAnyRole(roleCodes, EVENT_MANAGER_ROLE_CODES) && !isAdminViewingAsUser(isAdminUser);
  const isMultiDay = item ? isMultiDayEvent(item.startsAt, item.endsAt) : false;

  usePageMetadata({
    title: item ? item.title : "Detalle de evento",
    description: item?.shortDescription ?? "Detalle operativo del evento y base real para los siguientes bloques."
  });

  if (isLoading) {
    return (
      <section className="page-stack" aria-labelledby="event-detail-title">
        <div className="hero-panel">
          <p className="eyebrow">Detalle de evento</p>
          <h1 id="event-detail-title">Cargando detalle...</h1>
          <p className="section-lead">Estamos recuperando la ficha completa del evento.</p>
        </div>
      </section>
    );
  }

  if (isError || !item) {
    return (
      <section className="page-stack" aria-labelledby="event-detail-title">
        <div className="hero-panel">
          <p className="eyebrow">Detalle de evento</p>
          <h1 id="event-detail-title">No hemos podido abrir este evento</h1>
          <p className="section-lead">
            {error instanceof Error ? error.message : "El evento no existe o ya no esta disponible para tu sesion."}
          </p>
          <div className="action-row">
            <Link className="button button-secondary" to="/">
              Volver a eventos
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-stack event-detail-page" aria-labelledby="event-detail-title">
      <div className="event-detail-topbar">
        <Link className="events-back-link" to="/">
          <ChevronLeftGlyph />
          <span>Volver a eventos</span>
        </Link>

        {canManageEvents ? (
          <Link className="button button-primary event-detail-create-link" to="/panel/eventos/nuevo">
            <PlusGlyph />
            <span>Crear evento</span>
          </Link>
        ) : null}
      </div>

      <article className="card event-detail-hero">
        <div className="event-detail-hero-media">
          <EventDetailCover
            key={item.coverImageUrl ?? "event-detail-placeholder"}
            coverImageUrl={item.coverImageUrl}
            eventTypeLabel={item.eventTypeLabel}
          />

          <div className="event-detail-hero-overlay">
            <div className="event-detail-hero-badges">
              <span className="event-card-date-badge">{getEventRelativeBadge(item.startsAt, item.endsAt)}</span>
            </div>

            <div className="event-detail-hero-footer">
              <div className="event-detail-hero-copy">
                <p className="eyebrow">{item.eventTypeLabel}</p>
                <h1 id="event-detail-title">{item.title}</h1>
                <p>{item.shortDescription}</p>
              </div>

              <span className="event-detail-audience-badge">{getEventAudienceLabel(item)}</span>
            </div>
          </div>
        </div>
      </article>

      <div className="event-detail-grid-v2">
        <article className="card event-detail-main-card">
          <div className="card-topline">
            <div>
              <p className="eyebrow">Descripcion</p>
              <h2>Ficha del evento</h2>
            </div>
            <span className={`status-pill status-pill-${lifecycle?.tone ?? "muted"}`}>
              {lifecycle?.label ?? "Pendiente"}
            </span>
          </div>

          <p className="event-detail-copy event-detail-copy-strong">{formatEventDateRange(item.startsAt, item.endsAt)}</p>
          <p className="event-detail-copy">{item.longDescription}</p>
        </article>

        <aside className="event-detail-side-column">
          <article className="card event-detail-side-card">
            <p className="eyebrow">Resumen rapido</p>
            <h2>Todo lo importante de un vistazo</h2>

            <dl className="event-detail-facts-grid">
              {isMultiDay ? (
                <>
                  <DetailFact icon={<CalendarGlyph />} label="Inicio" value={formatEventDateTimeLabel(item.startsAt)} />
                  <DetailFact icon={<CalendarGlyph />} label="Fin" value={formatEventDateTimeLabel(item.endsAt)} />
                </>
              ) : (
                <>
                  <DetailFact icon={<CalendarGlyph />} label="Dia" value={formatEventDayLabel(item.startsAt)} />
                  <DetailFact icon={<ClockGlyph />} label="Horario" value={formatEventTimeRange(item.startsAt, item.endsAt)} />
                </>
              )}
              <DetailFact icon={<MapPinGlyph />} label="Lugar" value={item.locationText} />
              <DetailFact icon={<CoinGlyph />} label="Recompensa" value={`${item.coinReward} coins`} />
            </dl>
          </article>

          <EventAttendancePanel eventId={eventId} canManageEvents={canManageEvents} />
        </aside>
      </div>
    </section>
  );
}
