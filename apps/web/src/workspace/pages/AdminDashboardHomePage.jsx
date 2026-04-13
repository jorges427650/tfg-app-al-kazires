/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/workspace/pages/AdminDashboardHomePage.jsx
 * Modulo principal: src/workspace
 * Rol del fichero: Pantalla React del dominio workspace interno frontend. Presenta la ruta o vista operativa asociada a admin dashboard home page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/merch/hooks/useMerchCatalogQuery.js
 * - apps/web/src/events/hooks/useEventsQuery.js
 * - apps/web/src/auth/admin/hooks/useAdminUsersQuery.js
 * - apps/web/src/shared/admin/adminDashboardSnapshot.js
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePageMetadata.js
 *
 * Puntos de entrada / bloques principales:
 * - AdminDashboardHomePage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link } from "react-router-dom";
import { useMerchCatalogQuery } from "../../merch/hooks/useMerchCatalogQuery.js";
import { useEventsQuery } from "../../events/hooks/useEventsQuery.js";
import { useAdminUsersQuery } from "../../auth/admin/hooks/useAdminUsersQuery.js";
import { createAdminDashboardSnapshot } from "../../shared/admin/adminDashboardSnapshot.js";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";
import { usePageMetadata } from "../../shared/hooks/usePageMetadata.js";

const ADMIN_EVENT_DATE_TIME_FORMATTER = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short"
});

function AdminDashboardStat({ label, value, copy }) {
  return (
    <article className="admin-dashboard-stat-card">
      <p className="admin-dashboard-stat-label">{label}</p>
      <p className="admin-dashboard-stat-value">{value}</p>
      <p className="admin-dashboard-stat-copy">{copy}</p>
    </article>
  );
}

export function AdminDashboardHomePage() {
  const adminUsersQuery = useAdminUsersQuery(150);
  const eventsQuery = useEventsQuery(true);
  const merchQuery = useMerchCatalogQuery(true);
  const users = adminUsersQuery.data?.items ?? [];
  const events = eventsQuery.data ?? [];
  const merchItems = merchQuery.data ?? [];
  const {
    upcomingEvents,
    draftEventsCount,
    pausedUsersCount,
    lowStockItems,
    lowStockItemsCount,
    totalWishlistSaves
  } = createAdminDashboardSnapshot({
    users,
    events,
    merchItems,
    upcomingLimit: 4
  });
  const hasError =
    adminUsersQuery.isError || eventsQuery.isError || merchQuery.isError;

  usePageMetadata({
    title: "Panel admin",
    description:
      "Dashboard administrativo con resumen operativo del grupo, la agenda y la tienda."
  });

  return (
    <div className="admin-dashboard-page">
      {hasError ? (
        <StatusNotice tone="warning">
          Hay datos del dashboard que no se han podido cargar, pero los paneles siguen disponibles.
        </StatusNotice>
      ) : null}

      <section className="admin-dashboard-stat-grid" aria-label="Resumen ejecutivo">
        <AdminDashboardStat
          label="Usuarios visibles"
          value={adminUsersQuery.isLoading ? "..." : users.length}
          copy={users.length ? "Base activa de la app" : "Sin usuarios cargados"}
        />
        <AdminDashboardStat
          label="Operativa sensible"
          value={adminUsersQuery.isLoading ? "..." : pausedUsersCount}
          copy={
            pausedUsersCount
              ? "Usuarios en pausa o fuera de operativa"
              : "Todo el equipo esta activo"
          }
        />
        <AdminDashboardStat
          label="Borradores"
          value={eventsQuery.isLoading ? "..." : draftEventsCount}
          copy={
            draftEventsCount
              ? "Eventos pendientes de publicar"
              : "No hay eventos a medio preparar"
          }
        />
        <AdminDashboardStat
          label="Wishlist"
          value={merchQuery.isLoading ? "..." : totalWishlistSaves}
          copy={
            totalWishlistSaves
              ? "Guardados reales en tienda"
              : "Aun no hay articulos guardados"
          }
        />
      </section>

      <section className="admin-dashboard-module-grid" aria-label="Accesos de administracion">
        <Link className="admin-dashboard-module-card" to="/panel/admin/usuarios">
          <p className="profile-control-kicker">Usuarios</p>
          <h2>Permisos y operativa</h2>
          <p>
            Gestiona secciones, estado operativo y el directorio interno desde la tabla principal.
          </p>
        </Link>

        <Link className="admin-dashboard-module-card" to="/panel/eventos">
          <p className="profile-control-kicker">Agenda</p>
          <h2>Eventos y publicaciones</h2>
          <p>Prepara salidas, revisa borradores y mantén visible la agenda del grupo.</p>
        </Link>

        <Link className="admin-dashboard-module-card" to="/panel/merch">
          <p className="profile-control-kicker">Tienda</p>
          <h2>Catalogo y stock</h2>
          <p>
            Controla articulos, coins, wishlist y alertas de reposicion desde el panel de merch.
          </p>
        </Link>
      </section>

      <div className="admin-dashboard-detail-grid">
        <section className="admin-dashboard-card" aria-labelledby="admin-dashboard-events-title">
          <div className="card-topline">
            <div>
              <p className="eyebrow">Agenda</p>
              <h2 id="admin-dashboard-events-title">Proximos eventos</h2>
            </div>
            <span className="tag">
              {eventsQuery.isLoading ? "..." : upcomingEvents.length}
            </span>
          </div>

          {eventsQuery.isLoading ? (
            <p className="empty-state-copy">Cargando agenda...</p>
          ) : upcomingEvents.length ? (
            <ul className="admin-dashboard-list">
              {upcomingEvents.map((event) => (
                <li key={event.eventId}>
                  <strong>{event.title}</strong>
                  <span>
                    {event.startsAt
                      ? ADMIN_EVENT_DATE_TIME_FORMATTER.format(new Date(event.startsAt))
                      : "Fecha pendiente"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-state-copy">No hay eventos proximos publicados ahora mismo.</p>
          )}
        </section>

        <section className="admin-dashboard-card" aria-labelledby="admin-dashboard-merch-title">
          <div className="card-topline">
            <div>
              <p className="eyebrow">Tienda</p>
              <h2 id="admin-dashboard-merch-title">Alertas de stock</h2>
            </div>
            <span className="tag tag-muted">
              {merchQuery.isLoading ? "..." : lowStockItemsCount}
            </span>
          </div>

          {merchQuery.isLoading ? (
            <p className="empty-state-copy">Cargando catalogo...</p>
          ) : lowStockItemsCount ? (
            <ul className="admin-dashboard-list">
              {lowStockItems.slice(0, 5).map((item) => (
                <li key={item.itemId}>
                  <strong>{item.name}</strong>
                  <span>{item.totalStock} unidades restantes</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-state-copy">No hay prendas con stock bajo ahora mismo.</p>
          )}
        </section>
      </div>
    </div>
  );
}
