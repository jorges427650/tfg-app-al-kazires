/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/admin/pages/AdminUsersPage.jsx
 * Modulo principal: src/auth/admin
 * Rol del fichero: Pantalla React del dominio auth frontend. Presenta la ruta o vista operativa asociada a admin users page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePageMetadata.js
 * - apps/web/src/shared/hooks/useStatusFeedback.js
 * - apps/web/src/auth/admin/components/AdminUsersDirectorySection.jsx
 * - apps/web/src/auth/admin/hooks/useAdminUserOperationalStatusMutation.js
 * - apps/web/src/auth/admin/hooks/useAdminUserRolesMutation.js
 * - apps/web/src/auth/admin/hooks/useAdminUserSectionMutation.js
 *
 * Puntos de entrada / bloques principales:
 * - AdminUsersPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useCallback, useMemo, useState } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import { es } from "date-fns/locale";
import { useAuth } from "../../context/AuthContext.jsx";
import { ConfirmDialog } from "../../../shared/components/ConfirmDialog.jsx";
import { StatusNotice } from "../../../shared/components/StatusNotice.jsx";
import { usePageMetadata } from "../../../shared/hooks/usePageMetadata.js";
import { useStatusFeedback } from "../../../shared/hooks/useStatusFeedback.js";
import { AdminUsersDirectorySection } from "../components/AdminUsersDirectorySection.jsx";
import { useAdminUserOperationalStatusMutation } from "../hooks/useAdminUserOperationalStatusMutation.js";
import { useAdminUserRolesMutation } from "../hooks/useAdminUserRolesMutation.js";
import { useAdminUserSectionMutation } from "../hooks/useAdminUserSectionMutation.js";
import { useAdminUsersQuery } from "../hooks/useAdminUsersQuery.js";
import { useDeleteAdminUserMutation } from "../hooks/useDeleteAdminUserMutation.js";

const ADMIN_USERS_LIMIT = 150;

function getValidTimestamp(value) {
  if (!value) {
    return null;
  }

  const timestamp = new Date(value).getTime();

  return Number.isNaN(timestamp) ? null : timestamp;
}

function userHasRoleCode(user, targetRoleCode) {
  const normalizedTargetRoleCode = String(targetRoleCode ?? "").trim().toUpperCase();

  return (Array.isArray(user?.roleCodes) ? user.roleCodes : []).some(
    (roleCode) => String(roleCode ?? "").trim().toUpperCase() === normalizedTargetRoleCode
  );
}

function buildUsersSummary(users) {
  const sectionSet = new Set();
  const recentActivityCutoff = Date.now() - (7 * 24 * 60 * 60 * 1000);
  let adminCount = 0;
  let activeCount = 0;
  let pausedCount = 0;
  let inactiveCount = 0;
  let recentActivityCount = 0;
  let latestUser = null;
  let latestCreatedAt = Number.NEGATIVE_INFINITY;

  for (const user of users) {
    if (userHasRoleCode(user, "ADMIN")) {
      adminCount += 1;
    }

    const normalizedStatus = String(user.operationalStatusCode ?? "").trim().toUpperCase();

    if (normalizedStatus === "PAUSED") {
      pausedCount += 1;
    } else if (normalizedStatus === "INACTIVE") {
      inactiveCount += 1;
    } else {
      activeCount += 1;
    }

    const normalizedSection = String(user.section ?? "").trim();

    if (normalizedSection) {
      sectionSet.add(normalizedSection);
    }

    const lastActiveAt = getValidTimestamp(user.lastActiveAt);

    if (lastActiveAt && lastActiveAt >= recentActivityCutoff) {
      recentActivityCount += 1;
    }

    const createdAt = getValidTimestamp(user.createdAt);

    if (createdAt && createdAt > latestCreatedAt) {
      latestCreatedAt = createdAt;
      latestUser = user;
    }
  }

  return {
    adminCount,
    activeCount,
    pausedCount,
    inactiveCount,
    recentActivityCount,
    sectionCount: sectionSet.size,
    latestUser
  };
}

// The directory keeps both absolute and relative dates because operators need
// precise timestamps when editing, but faster scanning when browsing the list.
function formatDateTime(value) {
  if (!value) {
    return "Sin fecha";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no valida";
  }

  return format(date, "d MMM yyyy, HH:mm", { locale: es });
}

function formatRelativeDate(value) {
  if (!value) {
    return "Sin registros";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no valida";
  }

  return formatDistanceToNowStrict(date, {
    addSuffix: true,
    locale: es
  });
}

export function AdminUsersPage() {
  const { session, refreshSession } = useAuth();
  const usersQuery = useAdminUsersQuery(ADMIN_USERS_LIMIT);
  const updateOperationalStatusMutation = useAdminUserOperationalStatusMutation();
  const updateRolesMutation = useAdminUserRolesMutation();
  const updateSectionMutation = useAdminUserSectionMutation();
  const deleteUserMutation = useDeleteAdminUserMutation();
  const { status, setStatus } = useStatusFeedback();
  const [userPendingDelete, setUserPendingDelete] = useState(null);
  const [deleteDialogStatus, setDeleteDialogStatus] = useState(null);
  const users = usersQuery.data?.items ?? [];
  const isRefreshing = usersQuery.isFetching;
  const usersSummary = useMemo(() => buildUsersSummary(users), [users]);
  const usersNeedingFollowUp = usersSummary.pausedCount + usersSummary.inactiveCount;

  async function handleRefresh() {
    await usersQuery.refetch();
  }

  // All mutations flow through the same status helper so the page stays small
  // and every admin action reports success and failures consistently.
  const runMutation = useCallback(async (mutation, variables, fallbackMessage, onSuccess = null) => {
    try {
      const result = await mutation.mutateAsync(variables);

      if (onSuccess) {
        await onSuccess(result);
      }

      setStatus({
        tone: "success",
        message: result.message ?? fallbackMessage
      });

      return result;
    } catch (mutationError) {
      setStatus({
        tone: "warning",
        message:
          mutationError instanceof Error
            ? mutationError.message
            : fallbackMessage
      });
    }
  }, [setStatus]);

  async function handleOperationalStatusChange(userId, operationalStatusCode) {
    await runMutation(
      updateOperationalStatusMutation,
      {
        userId,
        operationalStatusCode
      },
      "No se pudo actualizar el estado operativo."
    );
  }

  async function handleSectionChange(userId, section) {
    await runMutation(
      updateSectionMutation,
      {
        userId,
        section
      },
      "No se pudo actualizar la seccion."
    );
  }

  async function handleRoleChange(userId, roleCodes) {
    await runMutation(
      updateRolesMutation,
      {
        userId,
        roleCodes
      },
      "No se pudieron actualizar los roles.",
      async () => {
        if (userId === session?.userId) {
          await refreshSession();
        }
      }
    );
  }

  function openDeleteUserDialog(user) {
    setDeleteDialogStatus(null);
    setUserPendingDelete(user);
  }

  function closeDeleteUserDialog({ force = false } = {}) {
    if (!force && deleteUserMutation.isPending) {
      return;
    }

    setDeleteDialogStatus(null);
    setUserPendingDelete(null);
  }

  async function handleDeleteUser() {
    if (!userPendingDelete) {
      return;
    }

    try {
      const result = await deleteUserMutation.mutateAsync({
        userId: userPendingDelete.userId
      });

      setStatus({
        tone: "success",
        message: result.message ?? "Usuario eliminado correctamente."
      });
      closeDeleteUserDialog({ force: true });
    } catch (mutationError) {
      setDeleteDialogStatus({
        tone: "warning",
        message:
          mutationError instanceof Error
            ? mutationError.message
            : "No se pudo eliminar el usuario."
      });
    }
  }

  usePageMetadata({
    title: "Panel admin - usuarios",
    description:
      "Gestion de usuarios, estados operativos y directorio interno desde el panel de administracion."
  });

  return (
    <section className="admin-users-page" aria-labelledby="admin-users-title">
      {status ? <StatusNotice tone={status.tone}>{status.message}</StatusNotice> : null}

      <div className="admin-users-overview-grid">
        <section className="admin-users-summary-card" aria-labelledby="admin-users-title">
          <p className="eyebrow">Usuarios</p>
          <h1 id="admin-users-title">Panel de usuarios</h1>

          <div className="admin-users-summary-grid">
            <article className="admin-users-summary-stat">
              <span className="admin-users-summary-label">Usuarios</span>
              <strong>{usersQuery.isLoading ? "..." : users.length}</strong>
            </article>
            <article className="admin-users-summary-stat">
              <span className="admin-users-summary-label">Admin</span>
              <strong>{usersQuery.isLoading ? "..." : usersSummary.adminCount}</strong>
            </article>
            <article className="admin-users-summary-stat">
              <span className="admin-users-summary-label">Secciones</span>
              <strong>{usersQuery.isLoading ? "..." : usersSummary.sectionCount}</strong>
            </article>
          </div>

          <p className="admin-users-summary-note">
            {usersQuery.isLoading
              ? "Estamos preparando el resumen del directorio."
              : usersSummary.latestUser
                ? `Ultima alta registrada: ${usersSummary.latestUser.fullName}`
                : "Todavia no hay usuarios cargados en el directorio."}
          </p>
        </section>

        <section className="admin-users-pulse-card" aria-labelledby="admin-users-pulse-title">
          <div>
            <p className="eyebrow">Operativa</p>
            <h2 id="admin-users-pulse-title">Pulso rapido</h2>
          </div>

          <dl className="admin-users-pulse-list">
            <div>
              <dt>Activos</dt>
              <dd>{usersQuery.isLoading ? "..." : usersSummary.activeCount}</dd>
            </div>
            <div>
              <dt>En pausa</dt>
              <dd>{usersQuery.isLoading ? "..." : usersSummary.pausedCount}</dd>
            </div>
            <div>
              <dt>Inactivos</dt>
              <dd>{usersQuery.isLoading ? "..." : usersSummary.inactiveCount}</dd>
            </div>
            <div>
              <dt>Actividad 7d</dt>
              <dd>{usersQuery.isLoading ? "..." : usersSummary.recentActivityCount}</dd>
            </div>
          </dl>

          <p className="admin-users-pulse-note">
            {usersQuery.isLoading
              ? "Preparando el pulso operativo del equipo."
              : usersNeedingFollowUp
                ? `${usersNeedingFollowUp} cuentas requieren seguimiento operativo.`
                : usersSummary.recentActivityCount
                  ? `${usersSummary.recentActivityCount} cuentas con actividad en la ultima semana.`
                  : "No hay incidencias operativas ahora mismo."}
          </p>
        </section>
      </div>

      <AdminUsersDirectorySection
        users={users}
        isLoading={usersQuery.isLoading}
        isError={usersQuery.isError}
        error={usersQuery.error}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        onChangeRoles={handleRoleChange}
        onChangeSection={handleSectionChange}
        onChangeOperationalStatus={handleOperationalStatusChange}
        onDeleteUser={openDeleteUserDialog}
        updateOperationalStatusMutation={updateOperationalStatusMutation}
        updateRolesMutation={updateRolesMutation}
        updateSectionMutation={updateSectionMutation}
        deleteUserMutation={deleteUserMutation}
        formatDateTime={formatDateTime}
        formatRelativeDate={formatRelativeDate}
      />

      {userPendingDelete ? (
        <ConfirmDialog
          title="Eliminar usuario"
          titleId="admin-user-delete-dialog-title"
          eyebrow="Usuarios"
          description={(
            <span>
              Vas a eliminar a <strong>{userPendingDelete.fullName}</strong> del directorio interno. Esta accion cerrara sus sesiones activas.
            </span>
          )}
          status={deleteDialogStatus}
          pending={deleteUserMutation.isPending}
          pendingLabel="Eliminando..."
          confirmLabel="Confirmar eliminacion"
          closeLabel="Cerrar confirmacion"
          onClose={closeDeleteUserDialog}
          onConfirm={handleDeleteUser}
        >
          <div className="event-delete-summary">
            <p className="event-delete-summary-label">Email</p>
            <p className="event-delete-summary-value">{userPendingDelete.email}</p>
            <p className="event-delete-summary-label">Seccion</p>
            <p className="event-delete-summary-value">{userPendingDelete.section || "Sin seccion"}</p>
          </div>
        </ConfirmDialog>
      ) : null}
    </section>
  );
}
