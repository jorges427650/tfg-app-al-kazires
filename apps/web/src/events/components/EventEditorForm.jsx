/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/components/EventEditorForm.jsx
 * Modulo principal: src/events
 * Rol del fichero: Componente React reutilizable del dominio events frontend. Encapsula la UI y la interaccion principal asociada a event editor form.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/sections/sectionCatalog.js
 * - apps/web/src/events/eventCatalog.js
 * - apps/web/src/shared/components/Glyphs.jsx
 * - apps/web/src/events/utils/eventPresentation.js
 * - apps/web/src/events/utils/eventCoverImage.js
 *
 * Puntos de entrada / bloques principales:
 * - EventEditorForm()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect, useRef, useState } from "react";
import { EVENT_SCOPE_OPTIONS, formatSectionLabel } from "../../shared/sections/sectionCatalog.js";
import { EVENT_TYPES, getDefaultCoinRewardForEventType, getEventTypeLabel } from "../eventCatalog.js";
import {
  CalendarGlyph,
  ClockGlyph,
  CoinGlyph,
  MapPinGlyph
} from "../../shared/components/Glyphs.jsx";
import { formatEventDateRange, formatEventTimeRange } from "../utils/eventPresentation.js";
import { createEventCoverDataUrl, validateEventCoverFile } from "../utils/eventCoverImage.js";

function createEmptyEventDraft() {
  return {
    title: "",
    eventType: "REUNION_SABADO",
    shortDescription: "",
    longDescription: "",
    locationText: "",
    coverImageUrl: "",
    coverImageName: "",
    startsDate: "",
    startsTime: "",
    endsDate: "",
    endsTime: "",
    sectionScope: "",
    coinReward: getDefaultCoinRewardForEventType("REUNION_SABADO"),
    isPublished: true
  };
}

function getLocalIsoParts(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return {
      date: "",
      time: ""
    };
  }

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  const localIso = localDate.toISOString();

  return {
    date: localIso.slice(0, 10),
    time: localIso.slice(11, 16)
  };
}

function parseDateValue(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? "").trim());

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsedDate = new Date(year, month - 1, day);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.getFullYear() !== year ||
    parsedDate.getMonth() !== month - 1 ||
    parsedDate.getDate() !== day
  ) {
    return null;
  }

  if (year > 9999) {
    return null;
  }

  return {
    day,
    month,
    year
  };
}

function parseTimeValue(value) {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(value ?? "").trim());

  if (!match) {
    return null;
  }

  return {
    hours: Number(match[1]),
    minutes: Number(match[2])
  };
}

function createEventDraftFromItem(item) {
  if (!item) {
    return createEmptyEventDraft();
  }

  const startsAt = getLocalIsoParts(item.startsAt);
  const endsAt = getLocalIsoParts(item.endsAt);

  return {
    title: item.title ?? "",
    eventType: item.eventType ?? "REUNION_SABADO",
    shortDescription: item.shortDescription ?? "",
    longDescription: item.longDescription ?? "",
    locationText: item.locationText ?? "",
    coverImageUrl: item.coverImageUrl ?? "",
    coverImageName: item.coverImageUrl ? "Portada actual" : "",
    startsDate: startsAt.date,
    startsTime: startsAt.time,
    endsDate: endsAt.date,
    endsTime: endsAt.time,
    sectionScope: item.sectionScope ?? "",
    coinReward: Number(item.coinReward ?? getDefaultCoinRewardForEventType(item.eventType)),
    isPublished: Boolean(item.isPublished)
  };
}

function toIsoDatetime(dateValue, timeValue) {
  const parsedDate = parseDateValue(dateValue);
  const parsedTime = parseTimeValue(timeValue);

  if (!parsedDate || !parsedTime) {
    return "";
  }

  const date = new Date(
    parsedDate.year,
    parsedDate.month - 1,
    parsedDate.day,
    parsedTime.hours,
    parsedTime.minutes
  );
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function getSubmissionErrorMessage(error, fallbackMessage) {
  if (error instanceof Error) {
    const fieldErrors = error.fieldErrors ?? {};
    const firstFieldMessage = Object.values(fieldErrors)
      .flat()
      .find((message) => typeof message === "string" && message.trim().length > 0);

    return firstFieldMessage ?? error.message;
  }

  return fallbackMessage;
}

function EventPreviewFact({ icon, label, value }) {
  return (
    <li className="event-editor-preview-fact">
      <span className="event-editor-preview-fact-icon" aria-hidden="true">
        {icon}
      </span>
      <div>
        <p className="event-editor-preview-fact-label">{label}</p>
        <p className="event-editor-preview-fact-value">{value}</p>
      </div>
    </li>
  );
}

function EventChoiceChip({ active, kicker = null, label, copy = null, onClick }) {
  return (
    <button
      className={active ? "event-editor-choice-chip event-editor-choice-chip-active" : "event-editor-choice-chip"}
      type="button"
      onClick={onClick}
      role="radio"
      aria-checked={active}
    >
      <span className="event-editor-choice-chip-content">
        {kicker ? <span className="event-editor-choice-kicker">{kicker}</span> : null}
        <span className="event-editor-choice-label">{label}</span>
        {copy ? <span className="event-editor-choice-copy">{copy}</span> : null}
      </span>
    </button>
  );
}

export function EventEditorForm({
  initialEvent = null,
  mode = "create",
  pending = false,
  submitLabel = null,
  formIdPrefix = "event-editor",
  onCancel = null,
  onSubmit
}) {
  const [eventDraft, setEventDraft] = useState(() => createEventDraftFromItem(initialEvent));
  const [eventCoverError, setEventCoverError] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const coverInputRef = useRef(null);

  useEffect(() => {
    setEventDraft(createEventDraftFromItem(initialEvent));
    setEventCoverError("");
    setSubmissionError("");
  }, [initialEvent]);

  function updateEventDraft(fieldName, value) {
    setEventDraft((currentDraft) => ({
      ...currentDraft,
      [fieldName]: value
    }));
  }

  function handleEventTypeChange(eventType) {
    setEventDraft((currentDraft) => ({
      ...currentDraft,
      eventType,
      coinReward: getDefaultCoinRewardForEventType(eventType)
    }));
  }

  async function handleEventCoverChange(event) {
    const file = event.target.files?.[0] ?? null;
    const validationMessage = validateEventCoverFile(file);

    if (validationMessage) {
      setEventCoverError(validationMessage);
      event.target.value = "";
      return;
    }

    try {
      const coverImageUrl = await createEventCoverDataUrl(file);

      setEventDraft((currentDraft) => ({
        ...currentDraft,
        coverImageUrl,
        coverImageName: file?.name ?? ""
      }));
      setEventCoverError("");
    } catch (coverError) {
      setEventCoverError(
        coverError instanceof Error ? coverError.message : "No se pudo preparar la portada del evento."
      );
    } finally {
      event.target.value = "";
    }
  }

  function clearEventCover() {
    setEventDraft((currentDraft) => ({
      ...currentDraft,
      coverImageUrl: "",
      coverImageName: ""
    }));
    setEventCoverError("");
  }

  function openCoverPicker() {
    coverInputRef.current?.click();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmissionError("");

    const startsAt = toIsoDatetime(eventDraft.startsDate, eventDraft.startsTime);
    const endsAt = toIsoDatetime(eventDraft.endsDate, eventDraft.endsTime);

    if (!startsAt || !endsAt) {
      setSubmissionError("Revisa fecha y hora antes de guardar.");
      return;
    }

    const {
      coverImageName: _coverImageName,
      startsDate: _startsDate,
      startsTime: _startsTime,
      endsDate: _endsDate,
      endsTime: _endsTime,
      ...eventPayload
    } = eventDraft;

    try {
      await onSubmit({
        ...eventPayload,
        coverImageUrl: eventDraft.coverImageUrl || null,
        sectionScope: eventDraft.sectionScope || null,
        startsAt,
        endsAt
      });

      if (mode === "create") {
        setEventDraft(createEmptyEventDraft());
      }

      setEventCoverError("");
      setSubmissionError("");
    } catch (error) {
      setSubmissionError(getSubmissionErrorMessage(error, "No se pudo guardar el evento."));
    }
  }

  const effectiveSubmitLabel =
    submitLabel ?? (mode === "edit" ? "Confirmar cambios" : "Crear evento");
  const startsAtIso = toIsoDatetime(eventDraft.startsDate, eventDraft.startsTime);
  const endsAtIso = toIsoDatetime(eventDraft.endsDate, eventDraft.endsTime);
  const previewTitle = eventDraft.title.trim() || (mode === "edit" ? "Evento sin titulo" : "Nuevo evento");
  const previewSubtitle =
    eventDraft.shortDescription.trim() ||
    "Anade un subtitulo corto para que la tarjeta del evento tenga contexto desde el primer vistazo.";
  const previewTypeLabel = getEventTypeLabel(eventDraft.eventType);
  const previewScopeLabel = eventDraft.sectionScope
    ? formatSectionLabel(eventDraft.sectionScope)
    : "Todo el grupo";
  const previewDateLabel =
    startsAtIso && endsAtIso
      ? formatEventDateRange(startsAtIso, endsAtIso)
      : "Todavia no has definido la ventana horaria del evento.";
  const previewTimeLabel =
    startsAtIso && endsAtIso ? formatEventTimeRange(startsAtIso, endsAtIso) : "Horario pendiente";
  const coverHelpId = `${formIdPrefix}-cover-help`;
  const coverErrorId = `${formIdPrefix}-cover-error`;
  const coverDescribedBy = eventCoverError ? `${coverHelpId} ${coverErrorId}` : coverHelpId;

  return (
    <form className="event-editor-form" onSubmit={handleSubmit} noValidate>
      <div className="event-editor-layout">
        <div className="event-editor-main">
          <section className="event-editor-panel">
            <div className="card-topline">
              <div>
                <p className="eyebrow">Base</p>
                <h3>Identidad y logistica</h3>
              </div>
              <span className={eventDraft.isPublished ? "tag" : "tag tag-muted"}>
                {eventDraft.isPublished ? "Listo para agenda" : "Borrador"}
              </span>
            </div>

            <p className="event-editor-panel-copy">
              Cierra el titulo, la ventana horaria y el alcance antes de pasar a la parte narrativa.
            </p>

            <div className="event-form-grid">
              <div className="field-group">
                <label className="field-label" htmlFor={`${formIdPrefix}-title`}>
                  Nombre del evento
                </label>
                <div className="field-shell">
                  <input
                    id={`${formIdPrefix}-title`}
                    className="field-input field-input-plain"
                    value={eventDraft.title}
                    onChange={(currentEvent) => updateEventDraft("title", currentEvent.target.value)}
                    placeholder="Reunion sabado kraal"
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor={`${formIdPrefix}-starts-date`}>
                  Inicio
                </label>
                <div className="event-editor-datetime-grid">
                  <input
                    id={`${formIdPrefix}-starts-date`}
                    className="field-input field-input-plain event-editor-date-input"
                    type="date"
                    min="0001-01-01"
                    max="9999-12-31"
                    value={eventDraft.startsDate}
                    onChange={(currentEvent) => updateEventDraft("startsDate", currentEvent.target.value)}
                  />
                  <input
                    id={`${formIdPrefix}-starts-time`}
                    className="field-input field-input-plain event-editor-time-input"
                    type="time"
                    value={eventDraft.startsTime}
                    onChange={(currentEvent) => updateEventDraft("startsTime", currentEvent.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor={`${formIdPrefix}-ends-date`}>
                  Fin
                </label>
                <div className="event-editor-datetime-grid">
                  <input
                    id={`${formIdPrefix}-ends-date`}
                    className="field-input field-input-plain event-editor-date-input"
                    type="date"
                    min="0001-01-01"
                    max="9999-12-31"
                    value={eventDraft.endsDate}
                    onChange={(currentEvent) => updateEventDraft("endsDate", currentEvent.target.value)}
                  />
                  <input
                    id={`${formIdPrefix}-ends-time`}
                    className="field-input field-input-plain event-editor-time-input"
                    type="time"
                    value={eventDraft.endsTime}
                    onChange={(currentEvent) => updateEventDraft("endsTime", currentEvent.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor={`${formIdPrefix}-location`}>
                  Lugar
                </label>
                <div className="field-shell">
                  <input
                    id={`${formIdPrefix}-location`}
                    className="field-input field-input-plain"
                    value={eventDraft.locationText}
                    onChange={(currentEvent) => updateEventDraft("locationText", currentEvent.target.value)}
                    placeholder="Local del grupo - Valencia"
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor={`${formIdPrefix}-coins`}>
                  Coins
                </label>
                <div className="field-shell">
                  <input
                    id={`${formIdPrefix}-coins`}
                    className="field-input field-input-plain"
                    type="number"
                    min="0"
                    max="250"
                    value={eventDraft.coinReward}
                    onChange={(currentEvent) =>
                      updateEventDraft("coinReward", Number(currentEvent.target.value))
                    }
                  />
                </div>
              </div>

              <div className="field-group field-group-span-2">
                <span className="field-label" id={`${formIdPrefix}-type-group-label`}>
                  Tipo de evento
                </span>
                <div className="event-editor-choice-grid" role="radiogroup" aria-labelledby={`${formIdPrefix}-type-group-label`}>
                  {EVENT_TYPES.map((eventType) => (
                    <EventChoiceChip
                      key={eventType.code}
                      active={eventDraft.eventType === eventType.code}
                      kicker={`${eventType.defaultCoinReward} coins`}
                      label={eventType.label}
                      copy="Tipo base del evento"
                      onClick={() => handleEventTypeChange(eventType.code)}
                    />
                  ))}
                </div>
              </div>

              <div className="field-group field-group-span-2">
                <span className="field-label" id={`${formIdPrefix}-scope-group-label`}>
                  Alcance
                </span>
                <div className="event-editor-choice-grid" role="radiogroup" aria-labelledby={`${formIdPrefix}-scope-group-label`}>
                  <EventChoiceChip
                    active={!eventDraft.sectionScope}
                    kicker="General"
                    label="Todo el grupo"
                    copy="Visible para toda la agenda"
                    onClick={() => updateEventDraft("sectionScope", "")}
                  />
                  {EVENT_SCOPE_OPTIONS.map((section) => (
                    <EventChoiceChip
                      key={section.value}
                      active={eventDraft.sectionScope === section.value}
                      kicker="Seccion"
                      label={section.label}
                      copy={`Solo ${section.label.toLowerCase()}`}
                      onClick={() => updateEventDraft("sectionScope", section.value)}
                    />
                  ))}
                </div>
              </div>
            </div>

            <label className="checkbox-row checkbox-row-block event-editor-publish-toggle">
              <input
                type="checkbox"
                checked={eventDraft.isPublished}
                onChange={(currentEvent) => updateEventDraft("isPublished", currentEvent.target.checked)}
              />
              <span>Publicar el evento nada mas guardarlo</span>
            </label>
          </section>

          <section className="event-editor-panel">
            <div className="card-topline">
              <div>
                <p className="eyebrow">Portada</p>
                <h3>Imagen principal</h3>
              </div>
            </div>

            <p className="event-editor-panel-copy">
              Usa una portada clara. El sistema la adapta al formato visual de las tarjetas.
            </p>

            <div className="event-cover-upload event-editor-cover-panel">
              <button
                className="event-editor-cover-dropzone"
                type="button"
                onClick={openCoverPicker}
                aria-label={eventDraft.coverImageUrl ? "Cambiar portada del evento" : "Subir portada del evento"}
                aria-describedby={coverDescribedBy}
                disabled={pending}
              >
                <span className="event-cover-preview-shell event-editor-cover-preview-shell">
                  {eventDraft.coverImageUrl ? (
                    <img
                      className="event-cover-preview"
                      src={eventDraft.coverImageUrl}
                      alt="Previsualizacion de la portada del evento"
                    />
                  ) : (
                    <span className="event-cover-placeholder event-editor-cover-placeholder">
                      <span className="event-editor-cover-placeholder-copy">
                        <strong>Subir portada</strong>
                        <span>{previewTypeLabel}</span>
                      </span>
                    </span>
                  )}
                </span>
              </button>
              <input
                ref={coverInputRef}
                id={`${formIdPrefix}-cover-file`}
                className="sr-only"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleEventCoverChange}
                disabled={pending}
                tabIndex={-1}
              />

              <div className="event-editor-cover-meta">
                <p id={coverHelpId} className="field-help">
                  {eventDraft.coverImageName
                    ? `Archivo preparado: ${eventDraft.coverImageName}`
                    : "Pulsa el recuadro para subir JPG, PNG o WebP. Una imagen horizontal funciona mejor para agenda y detalle."}
                </p>

                {eventDraft.coverImageUrl ? (
                  <button className="button button-secondary" type="button" onClick={clearEventCover}>
                    Quitar portada
                  </button>
                ) : null}
              </div>
            </div>

            {eventCoverError ? (
              <p id={coverErrorId} className="field-error">
                {eventCoverError}
              </p>
            ) : null}
          </section>

          <section className="event-editor-panel">
            <div className="card-topline">
              <div>
                <p className="eyebrow">Narrativa</p>
                <h3>Subtitulo y descripcion</h3>
              </div>
            </div>

            <p className="event-editor-panel-copy">
              Piensa esta parte como el texto editorial del evento: una linea para atraer y otra para orientar.
            </p>

            <div className="field-group">
              <label className="field-label" htmlFor={`${formIdPrefix}-short-description`}>
                Subtitulo opcional
              </label>
              <div className="field-shell field-shell-textarea">
                <textarea
                  id={`${formIdPrefix}-short-description`}
                  className="field-input field-input-plain field-textarea"
                  value={eventDraft.shortDescription}
                  onChange={(currentEvent) => updateEventDraft("shortDescription", currentEvent.target.value)}
                  placeholder="Linea breve que acompana al titulo si quieres darle mas contexto."
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor={`${formIdPrefix}-long-description`}>
                Descripcion opcional
              </label>
              <div className="field-shell field-shell-textarea">
                <textarea
                  id={`${formIdPrefix}-long-description`}
                  className="field-input field-input-plain field-textarea"
                  value={eventDraft.longDescription}
                  onChange={(currentEvent) => updateEventDraft("longDescription", currentEvent.target.value)}
                  placeholder="Contexto, objetivos, material o notas operativas si las necesitas."
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="event-editor-aside">
          <section className="event-editor-preview-card">
            <div className="event-editor-preview-media-shell">
              {eventDraft.coverImageUrl ? (
                <img
                  className="event-editor-preview-media"
                  src={eventDraft.coverImageUrl}
                  alt="Vista previa de la portada del evento"
                />
              ) : (
                <div className="event-editor-preview-placeholder">
                  <span>{previewTypeLabel}</span>
                </div>
              )}

              <div className="event-editor-preview-badges">
                <span className="event-card-date-badge">{previewScopeLabel}</span>
                <span className={eventDraft.isPublished ? "tag" : "tag tag-muted"}>
                  {eventDraft.isPublished ? "Visible" : "Borrador"}
                </span>
              </div>
            </div>

            <div className="event-editor-preview-body">
              <p className="eyebrow">{previewTypeLabel}</p>
              <h3>{previewTitle}</h3>
              <p className="event-editor-preview-copy">{previewSubtitle}</p>

              <ul className="event-editor-preview-facts">
                <EventPreviewFact
                  icon={<CalendarGlyph />}
                  label="Ventana"
                  value={previewDateLabel}
                />
                <EventPreviewFact
                  icon={<ClockGlyph />}
                  label="Horario"
                  value={previewTimeLabel}
                />
                <EventPreviewFact
                  icon={<MapPinGlyph />}
                  label="Lugar"
                  value={eventDraft.locationText.trim() || "Pendiente de confirmar"}
                />
                <EventPreviewFact
                  icon={<CoinGlyph />}
                  label="Recompensa"
                  value={`${eventDraft.coinReward || 0} coins`}
                />
              </ul>
            </div>
          </section>

          <section className="event-editor-note-card">
            <p className="eyebrow">Checklist</p>
            <h3>Antes de guardar</h3>
            <ul className="event-editor-note-list">
              <li>Comprueba si el evento debe salir ya publicado o quedarse como borrador.</li>
              <li>Asegura que lugar, horario y alcance se entienden sin abrir el detalle.</li>
              <li>Si hay portada, piensa en una imagen limpia y horizontal.</li>
            </ul>
          </section>
        </aside>
      </div>

      {submissionError ? <p className="field-error">{submissionError}</p> : null}

      <div className="action-row event-editor-actions">
        {onCancel ? (
          <button className="button button-secondary" type="button" onClick={onCancel} disabled={pending}>
            Cancelar
          </button>
        ) : (
          <span className="event-editor-actions-spacer" aria-hidden="true" />
        )}

        <button className="button button-primary event-editor-submit" type="submit" disabled={pending}>
          {pending ? "Guardando evento..." : effectiveSubmitLabel}
        </button>
      </div>
    </form>
  );
}
