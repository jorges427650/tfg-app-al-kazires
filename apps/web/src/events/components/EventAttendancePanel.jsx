/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/events/components/EventAttendancePanel.jsx
 * Modulo principal: src/events
 * Rol del fichero: Componente React reutilizable del dominio events frontend. Encapsula la UI y la interaccion principal asociada a event attendance panel.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/events/hooks/useCancelEventAttendanceMutation.js
 * - apps/web/src/events/hooks/useCloseEventAttendancePinMutation.js
 * - apps/web/src/events/hooks/useEventAttendanceQuery.js
 * - apps/web/src/events/hooks/useEventCheckInMutation.js
 * - apps/web/src/events/hooks/useOpenEventAttendancePinMutation.js
 * - apps/web/src/shared/components/Glyphs.jsx
 *
 * Puntos de entrada / bloques principales:
 * - EventAttendancePanel()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect, useMemo, useState } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import { es } from "date-fns/locale";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";
import { useCancelEventAttendanceMutation } from "../hooks/useCancelEventAttendanceMutation.js";
import { useCloseEventAttendancePinMutation } from "../hooks/useCloseEventAttendancePinMutation.js";
import { useEventAttendanceQuery } from "../hooks/useEventAttendanceQuery.js";
import { useEventCheckInMutation } from "../hooks/useEventCheckInMutation.js";
import { useOpenEventAttendancePinMutation } from "../hooks/useOpenEventAttendancePinMutation.js";
import { ClockGlyph, CloseGlyph, CoinGlyph, RefreshGlyph, UserGlyph } from "../../shared/components/Glyphs.jsx";

const PIN_DURATION_OPTIONS = [15, 20, 30, 45, 60, 90];

function normalizePinCode(value) {
  return String(value ?? "")
    .replace(/\D+/g, "")
    .slice(0, 6);
}

function formatAttendanceDateTime(value) {
  if (!value) {
    return "Pendiente";
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Pendiente";
  }

  return format(parsedDate, "d MMM · HH:mm", { locale: es });
}

function formatRemainingLabel(expiresAt) {
  if (!expiresAt) {
    return null;
  }

  const parsedDate = new Date(expiresAt);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return formatDistanceToNowStrict(parsedDate, {
    addSuffix: true,
    locale: es
  });
}

function resolvePinPresentation(pin, nowTimestamp) {
  const expiresAt = pin?.expiresAt ? new Date(pin.expiresAt) : null;
  const hasValidExpiry = expiresAt && !Number.isNaN(expiresAt.getTime());
  const isLocallyExpired = hasValidExpiry ? expiresAt.getTime() <= nowTimestamp : false;
  const normalizedStatus = pin?.status === "open" && isLocallyExpired ? "expired" : pin?.status ?? "closed";

  if (normalizedStatus === "open") {
    return {
      status: "open",
      badgeTone: "live",
      badgeLabel: "PIN abierto",
      tone: "success"
    };
  }

  if (normalizedStatus === "expired") {
    return {
      status: "expired",
      badgeTone: "closed",
      badgeLabel: "PIN caducado",
      tone: "warning"
    };
  }

  return {
    status: "closed",
    badgeTone: "muted",
    badgeLabel: "PIN cerrado",
    tone: "info"
  };
}

function buildErrorMessage(error, fallbackMessage) {
  return error instanceof Error ? error.message : fallbackMessage;
}

function buildCheckInSuccessMessage(result) {
  if (result?.data?.alreadyCheckedIn) {
    return result?.message ?? "Tu asistencia ya estaba registrada para este evento.";
  }

  const awardedCoins = Number(result?.data?.awardedCoins ?? 0);
  const currentCoinBalance = Number(result?.data?.currentCoinBalance ?? 0);

  if (awardedCoins > 0) {
    return `Asistencia registrada. Has ganado ${awardedCoins} coin${awardedCoins === 1 ? "" : "s"} y ahora tienes ${currentCoinBalance}.`;
  }

  return result?.message ?? "Asistencia registrada correctamente.";
}

function buildCancelAttendanceMessage(result) {
  const revokedCoins = Number(result?.data?.revokedCoins ?? 0);

  if (revokedCoins > 0) {
    return `Asistencia anulada y ${revokedCoins} coin${revokedCoins === 1 ? "" : "s"} retirada${revokedCoins === 1 ? "" : "s"}.`;
  }

  return result?.message ?? "Asistencia anulada correctamente.";
}

function AttendanceSummaryItem({ label, value }) {
  return (
    <div className="event-attendance-summary-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function AttendanceMetaItem({ icon, label, value }) {
  return (
    <div className="event-attendance-meta-item">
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

export function EventAttendancePanel({ eventId, canManageEvents }) {
  const attendanceQuery = useEventAttendanceQuery(eventId);
  const openPinMutation = useOpenEventAttendancePinMutation();
  const closePinMutation = useCloseEventAttendancePinMutation();
  const checkInMutation = useEventCheckInMutation();
  const cancelAttendanceMutation = useCancelEventAttendanceMutation();
  const [pinCode, setPinCode] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [feedback, setFeedback] = useState(null);
  const [nowTimestamp, setNowTimestamp] = useState(() => Date.now());

  useEffect(() => {
    setFeedback(null);
    setPinCode("");
  }, [eventId]);

  useEffect(() => {
    if (!attendanceQuery.data?.pin?.expiresAt) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setNowTimestamp(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [attendanceQuery.data?.pin?.expiresAt]);

  const attendance = attendanceQuery.data;
  const pinPresentation = useMemo(
    () => resolvePinPresentation(attendance?.pin, nowTimestamp),
    [attendance?.pin, nowTimestamp]
  );
  const isMutating =
    openPinMutation.isPending ||
    closePinMutation.isPending ||
    checkInMutation.isPending ||
    cancelAttendanceMutation.isPending;

  async function handleOpenPin() {
    try {
      const result = await openPinMutation.mutateAsync({
        eventId,
        payload: {
          durationMinutes
        }
      });

      setFeedback({
        tone: "success",
        message: result?.message ?? "PIN de asistencia abierto correctamente."
      });
    } catch (error) {
      setFeedback({
        tone: "warning",
        message: buildErrorMessage(error, "No se pudo abrir el PIN de asistencia.")
      });
    }
  }

  async function handleClosePin() {
    try {
      const result = await closePinMutation.mutateAsync(eventId);

      setFeedback({
        tone: "success",
        message: result?.message ?? "PIN de asistencia cerrado correctamente."
      });
    } catch (error) {
      setFeedback({
        tone: "warning",
        message: buildErrorMessage(error, "No se pudo cerrar el PIN de asistencia.")
      });
    }
  }

  async function handleCheckInSubmit(event) {
    event.preventDefault();

    try {
      const result = await checkInMutation.mutateAsync({
        eventId,
        payload: {
          pinCode
        }
      });

      setPinCode("");
      setFeedback({
        tone: "success",
        message: buildCheckInSuccessMessage(result)
      });
    } catch (error) {
      setFeedback({
        tone: "warning",
        message: buildErrorMessage(error, "No se pudo registrar la asistencia.")
      });
    }
  }

  async function handleCancelAttendance(attendee) {
    if (!attendee?.attendanceId) {
      return;
    }

    const shouldContinue = window.confirm(
      `Se anulara la asistencia de ${attendee.fullName} y se retiraran sus coins asociadas a este evento.`
    );

    if (!shouldContinue) {
      return;
    }

    try {
      const result = await cancelAttendanceMutation.mutateAsync({
        eventId,
        attendanceId: attendee.attendanceId
      });

      setFeedback({
        tone: "success",
        message: buildCancelAttendanceMessage(result)
      });
    } catch (error) {
      setFeedback({
        tone: "warning",
        message: buildErrorMessage(error, "No se pudo anular la asistencia.")
      });
    }
  }

  if (attendanceQuery.isLoading) {
    return (
      <article className="card event-detail-side-card event-detail-pin-card">
        <div className="event-attendance-header">
          <div>
            <p className="eyebrow">Asistencia</p>
            <h2>Check-in por PIN</h2>
          </div>
          <span className="tag tag-muted">Cargando</span>
        </div>

        <p className="event-detail-copy">Estamos preparando el estado de asistencia del evento.</p>
      </article>
    );
  }

  if (attendanceQuery.isError || !attendance) {
    return (
      <article className="card event-detail-side-card event-detail-pin-card">
        <div className="event-attendance-header">
          <div>
            <p className="eyebrow">Asistencia</p>
            <h2>Check-in por PIN</h2>
          </div>
          <span className="tag tag-muted">No disponible</span>
        </div>

        <StatusNotice tone="warning">
          {buildErrorMessage(
            attendanceQuery.error,
            "No hemos podido recuperar el estado de asistencia de este evento."
          )}
        </StatusNotice>
      </article>
    );
  }

  return (
    <article className="card event-detail-side-card event-detail-pin-card">
      <header className="event-attendance-header">
        <div className="event-attendance-header-copy">
          <p className="eyebrow">Asistencia</p>
          <h2>Check-in por PIN</h2>
          <p className="event-detail-copy">
            Abre una ventana temporal para fichar desde la app y consulta los últimos accesos.
          </p>
        </div>
        <span className={`status-pill status-pill-${pinPresentation.badgeTone}`}>
          {pinPresentation.badgeLabel}
        </span>
      </header>

      {feedback ? <StatusNotice tone={feedback.tone}>{feedback.message}</StatusNotice> : null}

      <section className="event-attendance-block event-attendance-block-leading">
        <div className="event-attendance-summary-grid">
          <AttendanceSummaryItem label="Asistentes" value={attendance.summary.attendeeCount} />
          <AttendanceSummaryItem label="Ultimo registro" value={formatAttendanceDateTime(attendance.summary.lastCheckedInAt)} />
          <AttendanceSummaryItem
            label="Tu estado"
            value={attendance.currentUserAttendance.checkedIn ? "Registrado" : "Pendiente"}
          />
        </div>
      </section>

      {canManageEvents && attendance.canManagePin ? (
        <section className="event-attendance-block">
          <div className="event-attendance-section-head">
            <div>
              <p className="eyebrow">Coordinacion</p>
              <h3>Ventana de acceso</h3>
            </div>
            {pinPresentation.status === "open" && attendance.pin.expiresAt ? (
              <span className="tag">Caduca {formatRemainingLabel(attendance.pin.expiresAt) ?? "pronto"}</span>
            ) : null}
          </div>

          <div className={`event-attendance-control-surface event-attendance-control-surface-${pinPresentation.status}`}>
            <div className="event-attendance-code-block">
              <span className="event-attendance-pin-kicker">PIN actual</span>
              <strong className="event-attendance-pin-code">
                {pinPresentation.status === "open" && attendance.pin.code ? attendance.pin.code : "------"}
              </strong>
              <p className="event-attendance-pin-copy">
                {pinPresentation.status === "open"
                  ? `Caduca ${formatRemainingLabel(attendance.pin.expiresAt) ?? "pronto"}.`
                  : pinPresentation.status === "expired"
                    ? "La ultima ventana ya caducó. Genera un PIN nuevo para reabrir el acceso."
                    : "Todavía no hay un PIN abierto para registrar asistencia."}
              </p>
            </div>

            <div className="event-attendance-actions-panel">
              <label className="event-attendance-duration-field">
                <span className="field-label">Duracion</span>
                <select
                  className="field-input field-input-plain"
                  value={durationMinutes}
                  onChange={(event) => setDurationMinutes(Number(event.target.value))}
                  disabled={isMutating}
                >
                  {PIN_DURATION_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option} min
                    </option>
                  ))}
                </select>
              </label>

              <div className="event-attendance-action-row">
                <button
                  className="button button-primary"
                  type="button"
                  onClick={handleOpenPin}
                  disabled={isMutating}
                >
                  <RefreshGlyph />
                  <span>{pinPresentation.status === "open" ? "Regenerar" : "Abrir PIN"}</span>
                </button>

                {pinPresentation.status === "open" ? (
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={handleClosePin}
                    disabled={isMutating}
                  >
                    Cerrar
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <dl className="event-attendance-meta-inline">
            <AttendanceMetaItem icon={<ClockGlyph />} label="Caduca" value={formatAttendanceDateTime(attendance.pin.expiresAt)} />
            <AttendanceMetaItem icon={<UserGlyph />} label="Abierto por" value={attendance.pin.openedBy?.fullName ?? "Pendiente"} />
          </dl>
        </section>
      ) : null}

      <section className="event-attendance-block">
        <div className="event-attendance-section-head">
          <div>
            <p className="eyebrow">Tu acceso</p>
            <h3>Registrar asistencia</h3>
          </div>
        </div>

        {attendance.currentUserAttendance.checkedIn ? (
          <StatusNotice tone="success">
            Tu asistencia ya esta registrada desde {formatAttendanceDateTime(attendance.currentUserAttendance.checkedInAt)}.
          </StatusNotice>
        ) : pinPresentation.status === "open" ? (
          <form className="event-attendance-checkin-inline" onSubmit={handleCheckInSubmit}>
            <label className="event-attendance-duration-field" htmlFor="event-pin-code">
              <span className="field-label">PIN del evento</span>
              <input
                id="event-pin-code"
                className="field-input event-attendance-pin-input"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="123456"
                value={pinCode}
                onChange={(event) => setPinCode(normalizePinCode(event.target.value))}
                maxLength={6}
                disabled={isMutating}
              />
            </label>

            <button
              className="button button-primary event-attendance-submit"
              type="submit"
              disabled={isMutating || pinCode.length !== 6}
            >
              Confirmar asistencia
            </button>
          </form>
        ) : (
          <StatusNotice tone={pinPresentation.tone}>
            {pinPresentation.status === "expired"
              ? "El PIN de asistencia ha caducado. Espera a que coordinacion abra uno nuevo."
              : "Aun no hay un PIN activo para registrar la asistencia desde la app."}
          </StatusNotice>
        )}
      </section>

      {canManageEvents && attendance.canManagePin ? (
        <section className="event-attendance-block">
          <div className="event-attendance-section-head">
            <div>
              <p className="eyebrow">Ultimos registros</p>
              <h3>Quien ya ha fichado</h3>
            </div>
          </div>

          {attendance.recentAttendees.length ? (
            <ul className="event-attendance-list" aria-label="Ultimos asistentes registrados">
              {attendance.recentAttendees.map((attendee) => (
                <li key={attendee.attendanceId} className="event-attendance-list-item">
                  <div className="event-attendance-list-copy">
                    <strong>{attendee.fullName}</strong>
                    <span>
                      {attendee.sectionLabel ?? "Grupo"} · {formatAttendanceDateTime(attendee.checkedInAt)}
                    </span>
                  </div>

                  <div className="event-attendance-list-actions">
                    {attendee.awardedCoins > 0 ? (
                      <span className="amount-chip">
                        <CoinGlyph />
                        <span>+{attendee.awardedCoins}</span>
                      </span>
                    ) : null}

                    <button
                      className="event-attendance-revoke-button"
                      type="button"
                      onClick={() => handleCancelAttendance(attendee)}
                      disabled={isMutating}
                      aria-label={`Anular asistencia de ${attendee.fullName}`}
                      title="Anular asistencia"
                    >
                      <CloseGlyph />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="event-detail-copy">
              Todavia no hay asistencias registradas para este evento desde la app.
            </p>
          )}
        </section>
      ) : null}
    </article>
  );
}
