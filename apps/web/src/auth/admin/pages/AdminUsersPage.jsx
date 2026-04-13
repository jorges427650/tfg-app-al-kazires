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
import { useCallback } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import { es } from "date-fns/locale";
import { useAuth } from "../../context/AuthContext.jsx";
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
  const users = usersQuery.data?.items ?? [];
  const isRefreshing = usersQuery.isFetching;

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

  async function handleDeleteUser(user) {
    const confirmed = window.confirm(
      `Eliminar a ${user.fullName} del directorio interno? Esta accion cerrara sus sesiones activas.`
    );

    if (!confirmed) {
      return;
    }

    await runMutation(
      deleteUserMutation,
      {
        userId: user.userId
      },
      "No se pudo eliminar el usuario."
    );
  }

  usePageMetadata({
    title: "Panel admin - usuarios",
    description:
      "Gestion de usuarios, estados operativos y directorio interno desde el panel de administracion."
  });

  return (
    <section className="admin-users-page">
      {status ? <StatusNotice tone={status.tone}>{status.message}</StatusNotice> : null}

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
        onDeleteUser={handleDeleteUser}
        updateOperationalStatusMutation={updateOperationalStatusMutation}
        updateRolesMutation={updateRolesMutation}
        updateSectionMutation={updateSectionMutation}
        deleteUserMutation={deleteUserMutation}
        formatDateTime={formatDateTime}
        formatRelativeDate={formatRelativeDate}
      />
    </section>
  );
}
