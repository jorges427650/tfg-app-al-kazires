/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/admin/components/AdminUsersDirectoryTable.jsx
 * Modulo principal: src/auth/admin
 * Rol del fichero: Tabla editable del directorio administrativo de usuarios.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-28
 *
 * Referencias directas:
 * - apps/web/src/auth/admin/components/adminUsersDirectoryModel.js
 * - apps/web/src/auth/rolePresentation.js
 * - apps/web/src/profile/operationalStatusPresentation.js
 * - apps/web/src/shared/sections/sectionCatalog.js
 *
 * Puntos de entrada / bloques principales:
 * - AdminUsersDirectoryTable()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Fragment } from "react";
import {
  formatRoleLabel,
  formatRoleList,
  MANAGEABLE_ROLE_OPTIONS
} from "../../rolePresentation.js";
import {
  EditGlyph,
  TrashGlyph
} from "../../../shared/components/Glyphs.jsx";
import { StatusBadge } from "../../../shared/components/StatusBadge.jsx";
import {
  formatOperationalStatusLabel,
  OPERATIONAL_STATUS_OPTIONS
} from "../../../profile/operationalStatusPresentation.js";
import { InitialsAvatar } from "../../../shared/components/InitialsAvatar.jsx";
import {
  formatSectionLabel,
  SECTION_OPTIONS
} from "../../../shared/sections/sectionCatalog.js";
import {
  ROWS_PER_PAGE_OPTIONS,
  areSameRoleSets,
  formatPresenceStatusLabel,
  getOperationalStatusChipClassName,
  getPresenceChipClassName,
  getPrimaryRoleCode,
  getTableRowClassName,
  hasProfilePhoto,
  sortRoleCodes
} from "./adminUsersDirectoryModel.js";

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

export function AdminUsersDirectoryTable({
  currentPage,
  currentUserId,
  deleteUserMutation,
  expandedUserId,
  formatDateTime,
  formatRelativeDate,
  onChangeOperationalStatus,
  onChangeRoles,
  onChangeSection,
  onCloseExpandedUser,
  onDeleteUser,
  onRoleToggle,
  onSort,
  onToggleExpandedUser,
  pageNumbers,
  pagedUsers,
  roleDraftsByUserId,
  rowsPerPage,
  setCurrentPage,
  setRowsPerPage,
  sortState,
  sortedUsers,
  totalPages,
  updateOperationalStatusMutation,
  updateRolesMutation,
  updateSectionMutation
}) {
  return (
    <div className="admin-users-table-shell">
      <div className="admin-users-table-scroll">
        <table className="data-table admin-users-table">
          <thead>
            <tr>
              <DirectoryTableHeader label="Usuario" sortKey="fullName" sortState={sortState} onSort={onSort} />
              <DirectoryTableHeader label="Email" sortKey="email" sortState={sortState} onSort={onSort} />
              <DirectoryTableHeader label="Seccion" sortKey="section" sortState={sortState} onSort={onSort} />
              <DirectoryTableHeader
                label="Conexion"
                sortKey="presence"
                sortState={sortState}
                onSort={onSort}
              />
              <DirectoryTableHeader
                label="Estado"
                sortKey="operationalStatus"
                sortState={sortState}
                onSort={onSort}
              />
              <DirectoryTableHeader label="Rol" sortKey="role" sortState={sortState} onSort={onSort} />
              <DirectoryTableHeader label="Alta" sortKey="createdAt" sortState={sortState} onSort={onSort} />
              <DirectoryTableHeader
                label="Ultima actividad"
                sortKey="lastActiveAt"
                sortState={sortState}
                onSort={onSort}
              />
              <th className="admin-users-actions-cell" scope="col">Acciones</th>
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
                            width="96"
                            height="96"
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
                            {isCurrentUser ? <StatusBadge className="tag tag-muted">Tu cuenta</StatusBadge> : null}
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
                        <span className={getPresenceChipClassName(user.presenceStatus)}>
                          <span className="admin-users-presence-dot" aria-hidden="true" />
                          {formatPresenceStatusLabel(user.presenceStatus)}
                        </span>
                        <span className="admin-users-cell-note">
                          {user.activeSessionLastSeenAt
                            ? `${formatRelativeDate(user.activeSessionLastSeenAt)} · ${Number(user.activeSessionCount ?? 0)} sesion${Number(user.activeSessionCount ?? 0) === 1 ? "" : "es"} activa${Number(user.activeSessionCount ?? 0) === 1 ? "" : "s"}`
                            : "Sin sesiones activas"}
                        </span>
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
                    <td className="admin-users-actions-cell">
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
                          onClick={() => onToggleExpandedUser(user)}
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
                      <td colSpan={9}>
                        <div className="admin-users-detail-card">
                          <div className="admin-users-detail-head">
                            <div>
                              <p className="request-notes-label">Editar usuario</p>
                            </div>
                            {isUserBusy ? <StatusBadge className="tag tag-muted">Guardando...</StatusBadge> : null}
                          </div>

                          <div className="admin-users-detail-grid">
                            <div className="admin-users-detail-note-box admin-users-role-editor">
                              <div className="admin-users-role-editor-head">
                                <div>
                                  <p className="request-notes-label">Roles</p>
                                </div>
                                {hasRoleChanges ? <StatusBadge>Cambios sin guardar</StatusBadge> : null}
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
                                      onClick={() => onRoleToggle(user.userId, roleOption.value)}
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
                              onClick={onCloseExpandedUser}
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
      </div>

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
  );
}
