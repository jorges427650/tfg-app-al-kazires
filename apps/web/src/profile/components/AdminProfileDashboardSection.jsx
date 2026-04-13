/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/profile/components/AdminProfileDashboardSection.jsx
 * Modulo principal: src/profile
 * Rol del fichero: Componente React reutilizable del dominio profile frontend. Encapsula la UI y la interaccion principal asociada a admin profile dashboard section.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/admin/hooks/useAdminUsersQuery.js
 * - apps/web/src/events/hooks/useEventsQuery.js
 * - apps/web/src/shared/components/StatusNotice.jsx
 *
 * Puntos de entrada / bloques principales:
 * - AdminProfileDashboardSection()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link } from "react-router-dom";
import { useAdminUsersQuery } from "../../auth/admin/hooks/useAdminUsersQuery.js";
import { useEventsQuery } from "../../events/hooks/useEventsQuery.js";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";

function UsersGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 12.5a2.5 2.5 0 1 0 0-5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 18.5c.8-2.3 2.8-3.5 5-3.5s4.2 1.2 5 3.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 16.5c.6-.8 1.5-1.3 2.5-1.5 1.2-.3 2.2.1 3 .9" />
    </svg>
  );
}

function CalendarGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 3v3M17 3v3M4 9h16" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5.5 5.5h13A1.5 1.5 0 0 1 20 7v11.5A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5V7a1.5 1.5 0 0 1 1.5-1.5Z"
      />
    </svg>
  );
}

function WorkspaceGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16v10H4z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 4h8M9 10h6M9 14h3" />
    </svg>
  );
}

function SectionGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 7.5h14M5 12h14M5 16.5h10" />
    </svg>
  );
}

function ArrowGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.5 14.5 12 9 17.5" />
    </svg>
  );
}

export function AdminProfileDashboardSection() {
  const adminUsersQuery = useAdminUsersQuery(150);
  const eventsQuery = useEventsQuery(true);
  const users = adminUsersQuery.data?.items ?? [];
  const events = eventsQuery.data ?? [];
  const now = Date.now();
  const upcomingEvents = events.filter(
    (event) => event.isPublished && new Date(event.endsAt).getTime() >= now
  );
  const draftEvents = events.filter((event) => !event.isPublished);
  const pausedUsers = users.filter((user) => String(user.operationalStatusCode ?? "").toUpperCase() !== "ACTIVE");
  const hasError = adminUsersQuery.isError || eventsQuery.isError;
  const isLoading = adminUsersQuery.isLoading || eventsQuery.isLoading;

  return (
    <div className="profile-section-stack">
      <section className="profile-collection-section" aria-labelledby="profile-admin-dashboard-title">
        <div className="profile-collection-head">
          <div>
            <p className="eyebrow">Dashboard</p>
            <h2 id="profile-admin-dashboard-title">Resumen operativo</h2>
          </div>
          <Link className="button button-secondary" to="/panel/admin">
            Abrir panel admin
          </Link>
        </div>

        {hasError ? (
          <StatusNotice tone="warning">
            No hemos podido cargar todo el dashboard de administracion. El panel sigue disponible.
          </StatusNotice>
        ) : null}

        <div className="profile-admin-strip" aria-label="Resumen de administracion">
          <div className="profile-admin-stat">
            <p className="profile-admin-stat-label">Operativa sensible</p>
            <p className="profile-admin-stat-value">{isLoading ? "..." : pausedUsers.length}</p>
            <p className="profile-admin-stat-copy">
              {pausedUsers.length ? "Usuarios en pausa o fuera de operativa" : "Todo el equipo esta activo"}
            </p>
          </div>

          <div className="profile-admin-stat">
            <p className="profile-admin-stat-label">Usuarios visibles</p>
            <p className="profile-admin-stat-value">{isLoading ? "..." : users.length}</p>
            <p className="profile-admin-stat-copy">
              {users.length ? "Base completa de la app disponible" : "Sin usuarios cargados"}
            </p>
          </div>

          <div className="profile-admin-stat">
            <p className="profile-admin-stat-label">Proximos eventos</p>
            <p className="profile-admin-stat-value">{isLoading ? "..." : upcomingEvents.length}</p>
            <p className="profile-admin-stat-copy">
              {upcomingEvents.length ? "Agenda visible en la app" : "Sin agenda publicada"}
            </p>
          </div>

          <div className="profile-admin-stat">
            <p className="profile-admin-stat-label">Borradores</p>
            <p className="profile-admin-stat-value">{isLoading ? "..." : draftEvents.length}</p>
            <p className="profile-admin-stat-copy">
              {draftEvents.length ? "Eventos pendientes de publicar" : "Todo lo creado esta publicado"}
            </p>
          </div>
        </div>
      </section>

      <section className="profile-collection-section" aria-labelledby="profile-admin-controls-title">
        <div className="profile-collection-head">
          <div>
            <p className="eyebrow">Control</p>
            <h2 id="profile-admin-controls-title">Panel de control</h2>
          </div>
        </div>

        <div className="profile-control-grid">
          <Link className="profile-control-card" to="/panel/admin">
            <span className="profile-control-icon" aria-hidden="true">
              <UsersGlyph />
            </span>
            <div className="profile-control-body">
              <p className="profile-control-kicker">Usuarios</p>
              <p className="profile-control-title">Usuarios y permisos</p>
              <p className="profile-control-copy">
                Revisa roles, secciones y estado operativo de la app.
              </p>
            </div>
            <div className="profile-control-meta">
              <span className="profile-control-badge">{isLoading ? "..." : users.length}</span>
              <span className="profile-control-arrow" aria-hidden="true">
                <ArrowGlyph />
              </span>
            </div>
          </Link>

          <Link className="profile-control-card" to="/panel/eventos/nuevo">
            <span className="profile-control-icon" aria-hidden="true">
              <CalendarGlyph />
            </span>
            <div className="profile-control-body">
              <p className="profile-control-kicker">Agenda</p>
              <p className="profile-control-title">Crear evento</p>
              <p className="profile-control-copy">
                Publica agenda nueva y deja preparados proximos bloques.
              </p>
            </div>
            <div className="profile-control-meta">
              <span className="profile-control-badge">{isLoading ? "..." : draftEvents.length}</span>
              <span className="profile-control-arrow" aria-hidden="true">
                <ArrowGlyph />
              </span>
            </div>
          </Link>

          <Link className="profile-control-card" to="/panel/grupo">
            <span className="profile-control-icon" aria-hidden="true">
              <WorkspaceGlyph />
            </span>
            <div className="profile-control-body">
              <p className="profile-control-kicker">Grupo</p>
              <p className="profile-control-title">Panel de grupo</p>
              <p className="profile-control-copy">
                Accede a la vista de coordinacion global del grupo.
              </p>
            </div>
            <div className="profile-control-meta">
              <span className="profile-control-arrow" aria-hidden="true">
                <ArrowGlyph />
              </span>
            </div>
          </Link>

          <Link className="profile-control-card" to="/panel/seccion">
            <span className="profile-control-icon" aria-hidden="true">
              <SectionGlyph />
            </span>
            <div className="profile-control-body">
              <p className="profile-control-kicker">Seccion</p>
              <p className="profile-control-title">Panel de seccion</p>
              <p className="profile-control-copy">
                Entra al espacio tactico para seguimiento por seccion.
              </p>
            </div>
            <div className="profile-control-meta">
              <span className="profile-control-arrow" aria-hidden="true">
                <ArrowGlyph />
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
