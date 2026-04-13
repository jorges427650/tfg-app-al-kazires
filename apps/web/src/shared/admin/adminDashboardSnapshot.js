/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/admin/adminDashboardSnapshot.js
 * Modulo principal: src/shared
 * Rol del fichero: Archivo de soporte del dominio shared frontend. Participa en la implementacion actual de admin dashboard snapshot.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - createAdminDashboardSnapshot()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
function isUpcomingPublishedEvent(event, now) {
  if (!event?.isPublished) {
    return false;
  }

  const endsAt = new Date(event.endsAt);
  return !Number.isNaN(endsAt.getTime()) && endsAt.getTime() >= now;
}

export function createAdminDashboardSnapshot({
  users = [],
  events = [],
  merchItems = [],
  now = Date.now(),
  upcomingLimit = null
} = {}) {
  const upcomingEvents = events.filter((event) => isUpcomingPublishedEvent(event, now));
  const draftEvents = events.filter((event) => !event?.isPublished);
  const pausedUsers = users.filter(
    (user) => String(user?.operationalStatusCode ?? "").toUpperCase() !== "ACTIVE"
  );
  const lowStockItems = merchItems.filter((item) => item?.lowStock);
  const totalWishlistSaves = merchItems.reduce(
    (sum, item) => sum + Number(item?.wishlistCount ?? 0),
    0
  );

  return {
    upcomingEvents:
      typeof upcomingLimit === "number" && upcomingLimit >= 0
        ? upcomingEvents.slice(0, upcomingLimit)
        : upcomingEvents,
    upcomingEventsCount: upcomingEvents.length,
    draftEvents,
    draftEventsCount: draftEvents.length,
    pausedUsers,
    pausedUsersCount: pausedUsers.length,
    lowStockItems,
    lowStockItemsCount: lowStockItems.length,
    totalWishlistSaves
  };
}
