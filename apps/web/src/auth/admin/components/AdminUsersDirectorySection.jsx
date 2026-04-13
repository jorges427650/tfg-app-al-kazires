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
import { Fragment, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  formatRoleLabel,
  formatRoleList,
  MANAGEABLE_ROLE_OPTIONS,
  ROLE_PRIORITY
} from "../../rolePresentation.js";
import {
  EditGlyph,
  RefreshGlyph,
  SearchGlyph,
  TrashGlyph
} from "../../../shared/components/Glyphs.jsx";
import {
  formatOperationalStatusLabel,
  OPERATIONAL_STATUS_OPTIONS
} from "../../../profile/operationalStatusPresentation.js";
import { InitialsAvatar } from "../../../shared/components/InitialsAvatar.jsx";
import { StatusNotice } from "../../../shared/components/StatusNotice.jsx";
import { usePagedCollection } from "../../../shared/hooks/usePagedCollection.js";
import {
  formatSectionLabel,
  SECTION_OPTIONS
} from "../../../shared/sections/sectionCatalog.js";
import { downloadCsv } from "../../../shared/utils/csv.js";

const ROLE_FILTER_OPTIONS = [
  { value: "", label: "Todos los roles" },
  ...MANAGEABLE_ROLE_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label
  }))
];
const ROWS_PER_PAGE_OPTIONS = [10, 25, 50];

function SortGlyph({ direction, isActive }) {
  return (
    <svg
      className={isActive ? "admin-users-sort-glyph admin-users-sort-glyph-active" : "admin-users-sort-glyph"}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        d="M8 9.2 12 5.2l4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m8 14.8 4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {isActive ? (
        <path
          d={direction === "desc" ? "M12 18.2V9.4" : "M12 5.8v8.8"}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
}

function getPrimaryRoleCode(roleCodes) {
  const normalizedRoleCodes = normalizeRoleCodes(roleCodes);

  return (
    ROLE_PRIORITY.find((roleCode) =>
      normalizedRoleCodes.some((currentRoleCode) => String(currentRoleCode).toUpperCase() === roleCode)
    ) ?? normalizedRoleCodes[0] ?? null
  );
}

function normalizeRoleCodes(roleCodes) {
  return Array.from(
    new Set(
      (Array.isArray(roleCodes) ? roleCodes : [])
        .map((roleCode) => String(roleCode ?? "").trim().toUpperCase())
        .filter(Boolean)
    )
  );
}

function sortRoleCodes(roleCodes) {
  return [...normalizeRoleCodes(roleCodes)].sort((leftRoleCode, rightRoleCode) => {
    const leftIndex = ROLE_PRIORITY.indexOf(leftRoleCode);
    const rightIndex = ROLE_PRIORITY.indexOf(rightRoleCode);
    const normalizedLeftIndex = leftIndex === -1 ? ROLE_PRIORITY.length : leftIndex;
    const normalizedRightIndex = rightIndex === -1 ? ROLE_PRIORITY.length : rightIndex;

    if (normalizedLeftIndex !== normalizedRightIndex) {
      return normalizedLeftIndex - normalizedRightIndex;
    }

    return leftRoleCode.localeCompare(rightRoleCode, "es", {
      sensitivity: "base"
    });
  });
}

function areSameRoleSets(leftRoleCodes, rightRoleCodes) {
  const leftNormalizedRoleCodes = sortRoleCodes(leftRoleCodes);
  const rightNormalizedRoleCodes = sortRoleCodes(rightRoleCodes);

  if (leftNormalizedRoleCodes.length !== rightNormalizedRoleCodes.length) {
    return false;
  }

  return leftNormalizedRoleCodes.every(
    (roleCode, index) => roleCode === rightNormalizedRoleCodes[index]
  );
}

function matchesUserSearch(user, searchValue) {
  const normalizedSearch = String(searchValue ?? "").trim().toLowerCase();

  if (!normalizedSearch) {
    return true;
  }

  return [
    user.fullName,
    user.email,
    user.profileStatusText,
    user.section,
    formatSectionLabel(user.section),
    user.operationalStatusCode,
    formatOperationalStatusLabel(user.operationalStatusCode),
    ...normalizeRoleCodes(user.roleCodes).map((roleCode) => formatRoleLabel(roleCode))
  ]
    .join(" ")
    .toLowerCase()
    .includes(normalizedSearch);
}

function compareNullableText(leftValue, rightValue) {
  return String(leftValue ?? "").localeCompare(String(rightValue ?? ""), "es", {
    sensitivity: "base"
  });
}

function compareNullableDate(leftValue, rightValue) {
  const leftTimestamp = leftValue ? new Date(leftValue).getTime() : Number.NEGATIVE_INFINITY;
  const rightTimestamp = rightValue ? new Date(rightValue).getTime() : Number.NEGATIVE_INFINITY;
  return leftTimestamp - rightTimestamp;
}

function sortUsers(users, sortState) {
  const directionFactor = sortState.direction === "desc" ? -1 : 1;

  return [...users].sort((leftUser, rightUser) => {
    let comparison = 0;

    switch (sortState.key) {
      case "email":
        comparison = compareNullableText(leftUser.email, rightUser.email);
        break;
      case "section":
        comparison = compareNullableText(
          formatSectionLabel(leftUser.section),
          formatSectionLabel(rightUser.section)
        );
        break;
      case "operationalStatus":
        comparison = compareNullableText(
          formatOperationalStatusLabel(leftUser.operationalStatusCode),
          formatOperationalStatusLabel(rightUser.operationalStatusCode)
        );
        break;
      case "role":
        comparison = compareNullableText(
          formatRoleLabel(getPrimaryRoleCode(leftUser.roleCodes)),
          formatRoleLabel(getPrimaryRoleCode(rightUser.roleCodes))
        );
        break;
      case "createdAt":
        comparison = compareNullableDate(leftUser.createdAt, rightUser.createdAt);
        break;
      case "lastActiveAt":
        comparison = compareNullableDate(leftUser.lastActiveAt, rightUser.lastActiveAt);
        break;
      default:
        comparison = compareNullableText(leftUser.fullName, rightUser.fullName);
        break;
    }

    if (!comparison) {
      comparison = compareNullableText(leftUser.fullName, rightUser.fullName);
    }

    return comparison * directionFactor;
  });
}

function buildVisiblePageNumbers(totalPages, currentPage) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  const sortedPages = [...pages].filter((page) => page >= 1 && page <= totalPages).sort((a, b) => a - b);
  const visiblePages = [];

  for (let index = 0; index < sortedPages.length; index += 1) {
    const page = sortedPages[index];
    const previousPage = sortedPages[index - 1];

    if (index > 0 && page - previousPage > 1) {
      visiblePages.push(`ellipsis-${previousPage}-${page}`);
    }

    visiblePages.push(page);
  }

  return visiblePages;
}

function getOperationalStatusChipClassName(operationalStatusCode) {
  const normalizedStatus = String(operationalStatusCode ?? "").trim().toUpperCase();

  if (normalizedStatus === "INACTIVE") {
    return "admin-user-status-chip admin-user-status-chip-inactive";
  }

  if (normalizedStatus === "PAUSED") {
    return "admin-user-status-chip admin-user-status-chip-paused";
  }

  return "admin-user-status-chip admin-user-status-chip-active";
}

function getTableRowClassName(user) {
  const normalizedStatus = String(user?.operationalStatusCode ?? "").trim().toUpperCase();

  if (normalizedStatus === "INACTIVE") {
    return "admin-users-table-row admin-users-table-row-inactive";
  }

  if (normalizedStatus === "PAUSED") {
    return "admin-users-table-row admin-users-table-row-paused";
  }

  return "admin-users-table-row";
}

function hasProfilePhoto(user) {
  return typeof user?.profilePhotoDataUrl === "string" && user.profilePhotoDataUrl.trim().length > 0;
}

function exportUsersToCsv(users, formatDateTime, formatRelativeDate) {
  downloadCsv({
    fileNamePrefix: "usuarios-al-kazires",
    headers: ["Nombre", "Email", "Seccion", "Estado", "Roles", "Alta", "Ultima actividad", "Frase visible"],
    rows: users.map((user) => [
        user.fullName,
        user.email,
        formatSectionLabel(user.section),
        formatOperationalStatusLabel(user.operationalStatusCode),
        formatRoleList(user.roleCodes, ", "),
        formatDateTime(user.createdAt),
        user.lastActiveAt
          ? `${formatRelativeDate(user.lastActiveAt)} (${formatDateTime(user.lastActiveAt)})`
          : "Sin actividad",
        user.profileStatusText || ""
      ])
  });
}

function DirectoryTableHeader({ label, sortKey, sortState, onSort }) {
  const isActive = sortState.key === sortKey;
  const ariaSort = isActive ? (sortState.direction === "asc" ? "ascending" : "descending") : "none";

  return (
    <th scope="col" aria-sort={ariaSort}>
      <button className="admin-users-head-button" type="button" onClick={() => onSort(sortKey)}>
        <span>{label}</span>
        <SortGlyph direction={sortState.direction} isActive={isActive} />
      </button>
    </th>
  );
}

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

        return true;
      }),
    [users, deferredSearchValue, selectedRoleFilter, selectedStatusFilter, selectedSectionFilter]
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
      selectedSectionFilter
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
      <div className="admin-users-toolbar">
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
      </div>

      <div className="event-studio-section-head admin-users-directory-head">
        <div>
          <p className="eyebrow">Directorio</p>
          <h1 id="admin-users-directory-title">Usuarios y operativa</h1>
        </div>
        <span className="tag">
          {filteredUsers.length} visibles{filteredUsers.length !== users.length ? ` de ${users.length}` : ""}
        </span>
      </div>

      {isLoading ? <p className="empty-state-copy">Cargando usuarios...</p> : null}

      {isError ? (
        <StatusNotice tone="warning">
          {error instanceof Error ? error.message : "No se pudieron recuperar los usuarios."}
        </StatusNotice>
      ) : null}

      {!isLoading && !filteredUsers.length ? (
        <div className="admin-empty-state">
          <p className="empty-state-title">No hay usuarios para este filtro</p>
          <p className="empty-state-copy">
            Ajusta la busqueda o limpia filtros para volver a revisar la operativa completa.
          </p>
        </div>
      ) : null}

      {!isLoading && filteredUsers.length ? (
        <div className="admin-users-table-shell">
          <table className="data-table admin-users-table">
            <thead>
              <tr>
                <DirectoryTableHeader label="Usuario" sortKey="fullName" sortState={sortState} onSort={handleSort} />
                <DirectoryTableHeader label="Email" sortKey="email" sortState={sortState} onSort={handleSort} />
                <DirectoryTableHeader label="Seccion" sortKey="section" sortState={sortState} onSort={handleSort} />
                <DirectoryTableHeader
                  label="Estado"
                  sortKey="operationalStatus"
                  sortState={sortState}
                  onSort={handleSort}
                />
                <DirectoryTableHeader label="Rol" sortKey="role" sortState={sortState} onSort={handleSort} />
                <DirectoryTableHeader label="Alta" sortKey="createdAt" sortState={sortState} onSort={handleSort} />
                <DirectoryTableHeader
                  label="Ultima actividad"
                  sortKey="lastActiveAt"
                  sortState={sortState}
                  onSort={handleSort}
                />
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pagedUsers.map((user) => {
                const isUpdatingOperationalStatus =
                  updateOperationalStatusMutation.isPending &&
                  updateOperationalStatusMutation.variables?.userId === user.userId;
                const isUpdatingRoles =
                  updateRolesMutation.isPending &&
                  updateRolesMutation.variables?.userId === user.userId;
                const isUpdatingSection =
                  updateSectionMutation.isPending &&
                  updateSectionMutation.variables?.userId === user.userId;
                const isDeletingUser =
                  deleteUserMutation.isPending && deleteUserMutation.variables?.userId === user.userId;
                const isUserBusy =
                  isUpdatingOperationalStatus || isUpdatingRoles || isUpdatingSection || isDeletingUser;
                const normalizedUserRoleCodes = sortRoleCodes(user.roleCodes);
                const primaryRoleCode = getPrimaryRoleCode(normalizedUserRoleCodes);
                const isExpanded = expandedUserId === user.userId;
                const isCurrentUser = user.userId === currentUserId;
                const roleDraft = sortRoleCodes(
                  roleDraftsByUserId[user.userId] ?? normalizedUserRoleCodes
                );
                const hasRoleChanges = !areSameRoleSets(roleDraft, normalizedUserRoleCodes);

                return (
                  <Fragment key={user.userId}>
                    <tr className={getTableRowClassName(user)}>
                      <td>
                        <div className="admin-users-user-cell">
                          {hasProfilePhoto(user) ? (
                            <img
                              className="admin-users-table-avatar admin-users-table-avatar-image"
                              src={user.profilePhotoDataUrl}
                              alt={`Foto de perfil de ${user.fullName}`}
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <InitialsAvatar
                              className="admin-users-table-avatar"
                              fullName={user.fullName}
                              fallback="??"
                            />
                          )}

                          <div className="admin-users-user-copy">
                            <div className="admin-users-user-name-row">
                              <span className="admin-users-user-name">{user.fullName}</span>
                              {isCurrentUser ? <span className="tag tag-muted">Tu cuenta</span> : null}
                            </div>
                            <span className="admin-users-user-note">
                              {user.profileStatusText || "Sin frase visible"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-cell-stack">
                          <span>{user.email}</span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-cell-stack">
                          <span>{formatSectionLabel(user.section)}</span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-cell-stack">
                          <span className={getOperationalStatusChipClassName(user.operationalStatusCode)}>
                            {formatOperationalStatusLabel(user.operationalStatusCode)}
                          </span>
                          <span className="admin-users-cell-note">
                            {user.isActive ? "Cuenta habilitada" : "Cuenta cerrada"}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-cell-stack admin-users-role-cell">
                          <span>{formatRoleLabel(primaryRoleCode) || "Sin roles"}</span>
                          <span className="admin-users-cell-note">
                            {formatRoleList(user.roleCodes, ", ")}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-cell-stack">
                          <span>{formatDateTime(user.createdAt)}</span>
                          <span className="admin-users-cell-note">{formatRelativeDate(user.createdAt)}</span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-cell-stack">
                          <span>{user.lastActiveAt ? formatRelativeDate(user.lastActiveAt) : "Sin actividad"}</span>
                          <span className="admin-users-cell-note">
                            {user.lastActiveAt ? formatDateTime(user.lastActiveAt) : "Sin sesion registrada"}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-users-action-row">
                          <button
                            className={
                              isExpanded
                                ? "admin-users-icon-button admin-users-icon-button-active"
                                : "admin-users-icon-button"
                            }
                            type="button"
                            aria-label={`Gestionar cuenta de ${user.fullName}`}
                            aria-pressed={isExpanded}
                            onClick={() => handleToggleExpandedUser(user)}
                            disabled={isUserBusy}
                          >
                            <EditGlyph />
                          </button>
                          <button
                            className="admin-users-icon-button admin-users-icon-button-danger"
                            type="button"
                            aria-label={`Eliminar a ${user.fullName}`}
                            title={
                              isCurrentUser
                                ? "No puedes eliminar tu propia cuenta desde este panel."
                                : `Eliminar a ${user.fullName}`
                            }
                            onClick={() => void onDeleteUser(user)}
                            disabled={isUserBusy || isCurrentUser}
                          >
                            <TrashGlyph />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isExpanded ? (
                      <tr className="admin-users-detail-row">
                        <td colSpan={8}>
                          <div className="admin-users-detail-card">
                            <div className="admin-users-detail-head">
                              <div>
                                <p className="request-notes-label">Editar usuario</p>
                              </div>
                              {isUserBusy ? <span className="tag tag-muted">Guardando...</span> : null}
                            </div>

                            <div className="admin-users-detail-grid">
                              <div className="admin-users-detail-note-box admin-users-role-editor">
                                <div className="admin-users-role-editor-head">
                                  <div>
                                    <p className="request-notes-label">Roles</p>
                                  </div>
                                  {hasRoleChanges ? <span className="tag">Cambios sin guardar</span> : null}
                                </div>

                                <div className="admin-users-role-grid" role="group" aria-label={`Roles de ${user.fullName}`}>
                                  {MANAGEABLE_ROLE_OPTIONS.map((roleOption) => {
                                    const isSelected = roleDraft.includes(roleOption.value);
                                    const isLockedRole = roleOption.isBaseRole;

                                    return (
                                      <button
                                        key={roleOption.value}
                                        className={
                                          isSelected
                                            ? isLockedRole
                                              ? "admin-users-role-button admin-users-role-button-active admin-users-role-button-locked"
                                              : "admin-users-role-button admin-users-role-button-active"
                                            : "admin-users-role-button"
                                        }
                                        type="button"
                                        onClick={() => handleRoleToggle(user.userId, roleOption.value)}
                                        aria-pressed={isSelected}
                                        disabled={isUserBusy || isLockedRole}
                                        title={
                                          isLockedRole
                                            ? "Scouter es el rol base y no se puede retirar."
                                            : `Alternar rol ${roleOption.label}`
                                        }
                                      >
                                        <span>{roleOption.label}</span>
                                        {isLockedRole ? (
                                          <span className="admin-users-role-button-note">Base</span>
                                        ) : null}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="field-group">
                                <label className="field-label" htmlFor={`user-section-${user.userId}`}>
                                  Seccion
                                </label>
                                <div className="field-shell">
                                  <select
                                    id={`user-section-${user.userId}`}
                                    className="field-input field-input-plain"
                                    value={user.section}
                                    onChange={(event) => onChangeSection(user.userId, event.target.value)}
                                    disabled={isUserBusy}
                                  >
                                    {SECTION_OPTIONS.map((option) => (
                                      <option key={option.value} value={option.value}>
                                        {option.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="field-group">
                                <label
                                  className="field-label"
                                  htmlFor={`user-operational-status-${user.userId}`}
                                >
                                  Estado operativo
                                </label>
                                <div className="field-shell">
                                  <select
                                    id={`user-operational-status-${user.userId}`}
                                    className="field-input field-input-plain"
                                    value={user.operationalStatusCode}
                                    onChange={(event) =>
                                      onChangeOperationalStatus(user.userId, event.target.value)
                                    }
                                    disabled={isUserBusy}
                                  >
                                    {OPERATIONAL_STATUS_OPTIONS.map((option) => (
                                      <option key={option.value} value={option.value}>
                                        {option.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            </div>

                            <div className="admin-users-detail-actions">
                              <button
                                className="button button-primary"
                                type="button"
                                onClick={() => void onChangeRoles(user.userId, roleDraft)}
                                disabled={isUserBusy || !hasRoleChanges}
                              >
                                {isUpdatingRoles ? "Guardando roles..." : "Guardar roles"}
                              </button>
                              <button
                                className="button button-secondary"
                                type="button"
                                onClick={() => setExpandedUserId(null)}
                              >
                                Cerrar
                              </button>
                              <button
                                className="button button-secondary admin-user-delete-button"
                                type="button"
                                onClick={() => void onDeleteUser(user)}
                                disabled={isUserBusy || isCurrentUser}
                              >
                                {isDeletingUser ? "Eliminando..." : "Eliminar usuario"}
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>

          <div className="admin-users-table-footer">
            <div className="admin-users-table-footer-meta">
              <label className="admin-users-rows-label" htmlFor="admin-users-rows-per-page">
                Filas por pagina
              </label>
              <select
                id="admin-users-rows-per-page"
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
              <span className="admin-users-footer-count">{sortedUsers.length} resultados</span>
            </div>

            <div className="admin-users-pagination" aria-label="Paginacion de usuarios">
              <button
                className="admin-users-page-button"
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
              >
                Anterior
              </button>

              {pageNumbers.map((pageNumber) =>
                typeof pageNumber === "string" ? (
                  <span key={pageNumber} className="admin-users-page-ellipsis" aria-hidden="true">
                    ...
                  </span>
                ) : (
                  <button
                    key={pageNumber}
                    className={
                      pageNumber === currentPage
                        ? "admin-users-page-button admin-users-page-button-active"
                        : "admin-users-page-button"
                    }
                    type="button"
                    onClick={() => setCurrentPage(pageNumber)}
                    aria-current={pageNumber === currentPage ? "page" : undefined}
                  >
                    {pageNumber}
                  </button>
                )
              )}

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
