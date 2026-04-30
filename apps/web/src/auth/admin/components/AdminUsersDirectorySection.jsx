/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/admin/components/AdminUsersDirectorySection.jsx
 * Modulo principal: src/auth/admin
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a admin users directory section.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/auth/rolePresentation.js
 * - apps/web/src/shared/components/Glyphs.jsx
 * - apps/web/src/profile/operationalStatusPresentation.js
 * - apps/web/src/shared/components/InitialsAvatar.jsx
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePagedCollection.js
 * - apps/web/src/shared/sections/sectionCatalog.js
 *
 * Puntos de entrada / bloques principales:
 * - AdminUsersDirectorySection()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  RefreshGlyph,
  SearchGlyph
} from "../../../shared/components/Glyphs.jsx";
import {
  OPERATIONAL_STATUS_OPTIONS
} from "../../../profile/operationalStatusPresentation.js";
import { EmptyState } from "../../../shared/components/EmptyState.jsx";
import { SectionHeader } from "../../../shared/components/SectionHeader.jsx";
import { StatusBadge } from "../../../shared/components/StatusBadge.jsx";
import { StatusNotice } from "../../../shared/components/StatusNotice.jsx";
import { Toolbar } from "../../../shared/components/Toolbar.jsx";
import { usePagedCollection } from "../../../shared/hooks/usePagedCollection.js";
import {
  formatSectionLabel,
  SECTION_OPTIONS
} from "../../../shared/sections/sectionCatalog.js";
import { AdminUsersDirectoryTable } from "./AdminUsersDirectoryTable.jsx";
import {
  PRESENCE_FILTER_OPTIONS,
  ROLE_FILTER_OPTIONS,
  areSameRoleSets,
  buildVisiblePageNumbers,
  exportUsersToCsv,
  matchesUserSearch,
  normalizePresenceStatus,
  normalizeRoleCodes,
  sortRoleCodes,
  sortUsers
} from "./adminUsersDirectoryModel.js";

export function AdminUsersDirectorySection({
  users,
  isLoading,
  isError,
  error,
  isRefreshing,
  onRefresh,
  onChangeRoles,
  onChangeSection,
  onChangeOperationalStatus,
  onDeleteUser,
  updateOperationalStatusMutation,
  updateRolesMutation,
  updateSectionMutation,
  deleteUserMutation,
  formatDateTime,
  formatRelativeDate
}) {
  const { session } = useAuth();
  const [searchValue, setSearchValue] = useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("");
  const [selectedSectionFilter, setSelectedSectionFilter] = useState("");
  const [selectedPresenceFilter, setSelectedPresenceFilter] = useState("");
  const [expandedUserId, setExpandedUserId] = useState(null);
  const [roleDraftsByUserId, setRoleDraftsByUserId] = useState({});
  const [sortState, setSortState] = useState({
    key: "fullName",
    direction: "asc"
  });
  const deferredSearchValue = useDeferredValue(searchValue);
  const currentUserId = session?.userId ?? null;

  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        if (!matchesUserSearch(user, deferredSearchValue)) {
          return false;
        }

        if (
          selectedRoleFilter &&
          !normalizeRoleCodes(user.roleCodes).some(
            (roleCode) => String(roleCode).trim().toUpperCase() === selectedRoleFilter
          )
        ) {
          return false;
        }

        if (
          selectedStatusFilter &&
          String(user.operationalStatusCode).trim().toUpperCase() !== selectedStatusFilter
        ) {
          return false;
        }

        if (selectedSectionFilter && String(user.section ?? "").trim() !== selectedSectionFilter) {
          return false;
        }

        if (
          selectedPresenceFilter &&
          normalizePresenceStatus(user.presenceStatus) !== selectedPresenceFilter
        ) {
          return false;
        }

        return true;
      }),
    [
      users,
      deferredSearchValue,
      selectedRoleFilter,
      selectedStatusFilter,
      selectedSectionFilter,
      selectedPresenceFilter
    ]
  );
  const sortedUsers = useMemo(() => sortUsers(filteredUsers, sortState), [filteredUsers, sortState]);
  const {
    currentPage,
    pagedItems: pagedUsers,
    rowsPerPage,
    setCurrentPage,
    setRowsPerPage,
    totalPages
  } = usePagedCollection(sortedUsers, {
    initialRowsPerPage: 10,
    resetDependencies: [
      deferredSearchValue,
      selectedRoleFilter,
      selectedStatusFilter,
      selectedSectionFilter,
      selectedPresenceFilter
    ]
  });
  const pageNumbers = useMemo(
    () => buildVisiblePageNumbers(totalPages, currentPage),
    [totalPages, currentPage]
  );

  useEffect(() => {
    if (expandedUserId && !users.some((user) => user.userId === expandedUserId)) {
      setExpandedUserId(null);
    }
  }, [expandedUserId, users]);

  useEffect(() => {
    if (!expandedUserId || updateRolesMutation.isPending) {
      return;
    }

    const expandedUser = users.find((user) => user.userId === expandedUserId);

    if (!expandedUser) {
      return;
    }

    const nextRoleDraft = sortRoleCodes(expandedUser.roleCodes);

    setRoleDraftsByUserId((currentRoleDrafts) => {
      const currentRoleDraft = currentRoleDrafts[expandedUserId] ?? [];

      if (areSameRoleSets(currentRoleDraft, nextRoleDraft)) {
        return currentRoleDrafts;
      }

      return {
        ...currentRoleDrafts,
        [expandedUserId]: nextRoleDraft
      };
    });
  }, [expandedUserId, updateRolesMutation.isPending, users]);

  function handleSort(nextSortKey) {
    setSortState((currentSortState) => {
      if (currentSortState.key === nextSortKey) {
        return {
          key: nextSortKey,
          direction: currentSortState.direction === "asc" ? "desc" : "asc"
        };
      }

      return {
        key: nextSortKey,
        direction: "asc"
      };
    });
  }

  function handleToggleExpandedUser(user) {
    if (expandedUserId === user.userId) {
      setExpandedUserId(null);
      return;
    }

    setRoleDraftsByUserId((currentRoleDrafts) => ({
      ...currentRoleDrafts,
      [user.userId]: sortRoleCodes(user.roleCodes)
    }));
    setExpandedUserId(user.userId);
  }

  function handleRoleToggle(userId, roleCode) {
    if (roleCode === "SCOUTER") {
      return;
    }

    setRoleDraftsByUserId((currentRoleDrafts) => {
      const currentRoleDraft = sortRoleCodes(currentRoleDrafts[userId] ?? []);
      const nextRoleDraft = currentRoleDraft.includes(roleCode)
        ? currentRoleDraft.filter((currentRoleCode) => currentRoleCode !== roleCode)
        : [...currentRoleDraft, roleCode];

      return {
        ...currentRoleDrafts,
        [userId]: sortRoleCodes(["SCOUTER", ...nextRoleDraft])
      };
    });
  }

  return (
    <section className="admin-users-directory-section" aria-labelledby="admin-users-directory-title">
      <Toolbar>
        <div className="admin-users-filter-grid">
          <div className="field-group admin-users-search-field">
            <label className="field-label" htmlFor="admin-users-search">
              Buscar
            </label>
            <div className="field-shell">
              <span className="field-icon">
                <SearchGlyph />
              </span>
              <input
                id="admin-users-search"
                className="field-input"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Nombre, correo o rol"
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="admin-users-role-filter">
              Rol
            </label>
            <div className="field-shell">
              <select
                id="admin-users-role-filter"
                className="field-input field-input-plain"
                value={selectedRoleFilter}
                onChange={(event) => setSelectedRoleFilter(event.target.value)}
              >
                {ROLE_FILTER_OPTIONS.map((option) => (
                  <option key={option.value || "all"} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="admin-users-status-filter">
              Estado
            </label>
            <div className="field-shell">
              <select
                id="admin-users-status-filter"
                className="field-input field-input-plain"
                value={selectedStatusFilter}
                onChange={(event) => setSelectedStatusFilter(event.target.value)}
              >
                <option value="">Todos los estados</option>
                {OPERATIONAL_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="admin-users-presence-filter">
              Conexion
            </label>
            <div className="field-shell">
              <select
                id="admin-users-presence-filter"
                className="field-input field-input-plain"
                value={selectedPresenceFilter}
                onChange={(event) => setSelectedPresenceFilter(event.target.value)}
              >
                {PRESENCE_FILTER_OPTIONS.map((option) => (
                  <option key={option.value || "all"} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="admin-users-section-filter">
              Seccion
            </label>
            <div className="field-shell">
              <select
                id="admin-users-section-filter"
                className="field-input field-input-plain"
                value={selectedSectionFilter}
                onChange={(event) => setSelectedSectionFilter(event.target.value)}
              >
                <option value="">Todas las secciones</option>
                {SECTION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="admin-users-toolbar-actions">
          <button
            className="button admin-toolbar-button admin-toolbar-button-secondary admin-toolbar-button-text-only"
            type="button"
            onClick={() => exportUsersToCsv(sortedUsers, formatDateTime, formatRelativeDate)}
            disabled={!sortedUsers.length}
          >
            <span className="admin-toolbar-button-label">Exportar CSV</span>
          </button>
          <button
            className="button admin-toolbar-button admin-toolbar-button-secondary"
            type="button"
            onClick={() => void onRefresh()}
            disabled={isRefreshing}
          >
            <span className="admin-toolbar-button-icon" aria-hidden="true">
              <RefreshGlyph />
            </span>
            <span className="admin-toolbar-button-label">
              {isRefreshing ? "Actualizando..." : "Recargar"}
            </span>
          </button>
        </div>
      </Toolbar>

      <SectionHeader
        eyebrow="Listado"
        title="Usuarios del grupo"
        titleId="admin-users-directory-title"
        actions={(
          <StatusBadge>
            {filteredUsers.length} visibles{filteredUsers.length !== users.length ? ` de ${users.length}` : ""}
          </StatusBadge>
        )}
      />

      {isLoading ? <p className="empty-state-copy">Cargando usuarios...</p> : null}

      {isError ? (
        <StatusNotice tone="warning">
          {error instanceof Error ? error.message : "No se pudieron recuperar los usuarios."}
        </StatusNotice>
      ) : null}

      {!isLoading && !filteredUsers.length ? (
        <EmptyState
          title="No hay usuarios para este filtro"
          copy="Ajusta la busqueda o limpia filtros para volver a revisar la operativa completa."
        />
      ) : null}

      {!isLoading && filteredUsers.length ? (
        <AdminUsersDirectoryTable
          currentPage={currentPage}
          currentUserId={currentUserId}
          deleteUserMutation={deleteUserMutation}
          expandedUserId={expandedUserId}
          formatDateTime={formatDateTime}
          formatRelativeDate={formatRelativeDate}
          onChangeOperationalStatus={onChangeOperationalStatus}
          onChangeRoles={onChangeRoles}
          onChangeSection={onChangeSection}
          onCloseExpandedUser={() => setExpandedUserId(null)}
          onDeleteUser={onDeleteUser}
          onRoleToggle={handleRoleToggle}
          onSort={handleSort}
          onToggleExpandedUser={handleToggleExpandedUser}
          pageNumbers={pageNumbers}
          pagedUsers={pagedUsers}
          roleDraftsByUserId={roleDraftsByUserId}
          rowsPerPage={rowsPerPage}
          setCurrentPage={setCurrentPage}
          setRowsPerPage={setRowsPerPage}
          sortState={sortState}
          sortedUsers={sortedUsers}
          totalPages={totalPages}
          updateOperationalStatusMutation={updateOperationalStatusMutation}
          updateRolesMutation={updateRolesMutation}
          updateSectionMutation={updateSectionMutation}
        />
      ) : null}
    </section>
  );
}
