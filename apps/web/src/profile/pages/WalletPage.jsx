/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/profile/pages/WalletPage.jsx
 * Modulo principal: src/profile
 * Rol del fichero: Pantalla React del dominio profile frontend. Presenta la ruta o vista operativa asociada a wallet page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePageMetadata.js
 * - apps/web/src/profile/hooks/useOwnWalletQuery.js
 *
 * Puntos de entrada / bloques principales:
 * - WalletPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";
import { usePageMetadata } from "../../shared/hooks/usePageMetadata.js";
import { useOwnWalletQuery } from "../hooks/useOwnWalletQuery.js";

function formatCompactDateTime(value) {
  if (!value) {
    return "Sin fecha";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Sin fecha";
  }

  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

export function WalletPage() {
  const { session } = useAuth();
  const walletQuery = useOwnWalletQuery(session?.userId, Boolean(session));
  const coinBalance = Number(walletQuery.data?.coinBalance ?? session?.coinBalance ?? 0);
  const entries = walletQuery.data?.entries ?? [];

  usePageMetadata({
    title: "Wallet",
    description: "Coins y movimientos del usuario con el mismo lenguaje visual del resto de la app."
  });

  return (
    <section className="app-section-screen" aria-labelledby="wallet-page-title">
      <header className="app-section-header">
        <div>
          <p className="eyebrow">Wallet</p>
          <h1 id="wallet-page-title">Coins y movimientos</h1>
          <p className="app-section-copy">
            Tu saldo se actualiza cuando confirmas asistencia en eventos con PIN.
          </p>
        </div>
      </header>

      {walletQuery.isError ? (
        <StatusNotice tone="warning">
          No hemos podido recuperar los movimientos de tu wallet en este momento.
        </StatusNotice>
      ) : null}

      <article className="app-section-card app-section-card-feature profile-wallet-page-summary">
        <div>
          <p className="eyebrow">Saldo disponible</p>
          <h2 className="profile-wallet-balance">{coinBalance}</h2>
          <p className="profile-wallet-copy">
            Coins listas para futuras funciones de tienda y recompensas internas.
          </p>
        </div>
        <span className="amount-chip">
          {entries.length} movim{entries.length === 1 ? "iento" : "ientos"}
        </span>
      </article>

      <article className="app-section-card">
        <div className="profile-collection-head">
          <div>
            <p className="eyebrow">Historial</p>
            <h2>Últimos movimientos</h2>
          </div>
          <Link className="button button-secondary" to="/perfil">
            Volver al perfil
          </Link>
        </div>

        {walletQuery.isLoading ? (
          <div className="admin-empty-state">
            <p className="empty-state-title">Cargando wallet</p>
            <p className="empty-state-copy">Estamos reuniendo tus últimos movimientos.</p>
          </div>
        ) : entries.length ? (
          <ul className="profile-wallet-entry-list" aria-label="Movimientos de wallet">
            {entries.map((entry) => (
              <li key={entry.entryId} className="profile-wallet-entry">
                <div>
                  <strong>{entry.description ?? "Movimiento de wallet"}</strong>
                  <span>{formatCompactDateTime(entry.createdAt)}</span>
                  {entry.event ? (
                    <span className="profile-wallet-entry-note">
                      {entry.event.title} · {entry.event.eventTypeLabel ?? "Evento"}
                    </span>
                  ) : null}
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
            <p className="empty-state-title">Todavía no hay movimientos</p>
            <p className="empty-state-copy">
              En cuanto confirmes asistencia en eventos, el ledger aparecerá aquí.
            </p>
          </div>
        )}
      </article>
    </section>
  );
}
