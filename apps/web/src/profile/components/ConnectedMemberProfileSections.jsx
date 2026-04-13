/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/profile/components/ConnectedMemberProfileSections.jsx
 * Modulo principal: src/profile
 * Rol del fichero: Componente React reutilizable del dominio profile frontend. Encapsula la UI y la interaccion principal asociada a connected member profile sections.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/merch/components/ProfileWishlistSection.jsx
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/profile/hooks/useOwnProfileActivityQuery.js
 * - apps/web/src/profile/hooks/useOwnWalletQuery.js
 * - apps/web/src/profile/utils/profileFormatters.js
 *
 * Puntos de entrada / bloques principales:
 * - ConnectedMemberProfileSections()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link } from "react-router-dom";
import { ProfileWishlistSection } from "../../merch/components/ProfileWishlistSection.jsx";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";
import { useOwnProfileActivityQuery } from "../hooks/useOwnProfileActivityQuery.js";
import { useOwnWalletQuery } from "../hooks/useOwnWalletQuery.js";
import {
  formatCompactDateTime,
  formatEventDateLabel
} from "../utils/profileFormatters.js";

export function ConnectedMemberProfileSections({ userId = null, coinBalance = 0 }) {
  const activityQuery = useOwnProfileActivityQuery(userId, Boolean(userId));
  const walletQuery = useOwnWalletQuery(userId, Boolean(userId));
  const activityItems = activityQuery.data?.items ?? [];
  const walletEntries = walletQuery.data?.entries ?? [];
  const walletBalance = Number(walletQuery.data?.coinBalance ?? coinBalance);

  return (
    <div className="profile-section-stack">
      <section className="profile-collection-section" aria-labelledby="profile-attended-events-live-title">
        <div className="profile-collection-head">
          <div>
            <p className="eyebrow">Actividad</p>
            <h2 id="profile-attended-events-live-title">Eventos asistidos</h2>
          </div>
          <span className="tag">{activityItems.length} registro{activityItems.length === 1 ? "" : "s"}</span>
        </div>

        {activityQuery.isError ? (
          <StatusNotice tone="warning">
            No hemos podido recuperar tu historial de asistencia ahora mismo.
          </StatusNotice>
        ) : null}

        {activityQuery.isLoading ? (
          <div className="admin-empty-state">
            <p className="empty-state-title">Cargando historial</p>
            <p className="empty-state-copy">Estamos preparando tus ultimos check-ins confirmados.</p>
          </div>
        ) : activityItems.length ? (
          <div className="profile-activity-list" aria-label="Ultimos eventos asistidos">
            {activityItems.map((activityItem) => (
              <Link
                key={activityItem.attendanceId}
                className="profile-activity-card"
                to={`/eventos/${activityItem.event.eventId}`}
              >
                <div className="profile-activity-card-head">
                  <div>
                    <p className="profile-control-kicker">{activityItem.event.eventTypeLabel ?? "Evento"}</p>
                    <h3 className="profile-activity-card-title">{activityItem.event.title}</h3>
                  </div>
                  <span className="amount-chip">
                    +{activityItem.awardedCoins} coin{activityItem.awardedCoins === 1 ? "" : "s"}
                  </span>
                </div>

                <dl className="profile-activity-meta">
                  <div>
                    <dt>Asistencia</dt>
                    <dd>{formatCompactDateTime(activityItem.checkedInAt)}</dd>
                  </div>
                  <div>
                    <dt>Fecha del evento</dt>
                    <dd>{formatEventDateLabel(activityItem.event.startsAt, activityItem.event.endsAt)}</dd>
                  </div>
                  <div>
                    <dt>Lugar</dt>
                    <dd>{activityItem.event.locationText ?? "Sin ubicacion definida"}</dd>
                  </div>
                  <div>
                    <dt>Alcance</dt>
                    <dd>{activityItem.event.sectionScopeLabel ?? "Todo el grupo"}</dd>
                  </div>
                </dl>
              </Link>
            ))}
          </div>
        ) : (
          <div className="admin-empty-state">
            <p className="empty-state-title">Aun no hay historial de asistencia</p>
            <p className="empty-state-copy">
              Cuando confirmes asistencia con PIN, tus eventos apareceran aqui automaticamente.
            </p>
          </div>
        )}
      </section>

      <section className="profile-collection-section" aria-labelledby="profile-wallet-live-title">
        <div className="profile-collection-head">
          <div>
            <p className="eyebrow">Wallet</p>
            <h2 id="profile-wallet-live-title">Coins y movimientos</h2>
          </div>
          <Link className="button button-secondary" to="/wallet">
            Abrir wallet
          </Link>
        </div>

        {walletQuery.isError ? (
          <StatusNotice tone="warning">
            No hemos podido recuperar tus movimientos de coins ahora mismo.
          </StatusNotice>
        ) : null}

        <div className="profile-wallet-summary-card">
          <div>
            <p className="profile-control-kicker">Saldo actual</p>
            <p className="profile-wallet-balance">{walletBalance}</p>
            <p className="profile-wallet-copy">
              Coins acumuladas por asistencia confirmada y futuras acciones de la app.
            </p>
          </div>
          <span className="amount-chip">
            {walletEntries.length} movim{walletEntries.length === 1 ? "iento" : "ientos"}
          </span>
        </div>

        {walletQuery.isLoading ? (
          <div className="admin-empty-state">
            <p className="empty-state-title">Cargando movimientos</p>
            <p className="empty-state-copy">Estamos reuniendo los ultimos cambios de tu wallet.</p>
          </div>
        ) : walletEntries.length ? (
          <ul className="profile-wallet-entry-list" aria-label="Ultimos movimientos de coins">
            {walletEntries.slice(0, 4).map((entry) => (
              <li key={entry.entryId} className="profile-wallet-entry">
                <div>
                  <strong>{entry.description ?? "Movimiento de wallet"}</strong>
                  <span>{formatCompactDateTime(entry.createdAt)}</span>
                </div>
                <span className="amount-chip">
                  {entry.deltaCoins >= 0 ? "+" : ""}
                  {entry.deltaCoins}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="admin-empty-state">
            <p className="empty-state-title">Todavia no hay movimientos</p>
            <p className="empty-state-copy">
              En cuanto confirmes asistencia en eventos, tus coins apareceran aqui.
            </p>
          </div>
        )}
      </section>

      <ProfileWishlistSection userId={userId} />
    </div>
  );
}
