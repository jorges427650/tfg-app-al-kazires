/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/admin/api/adminUsers.js
 * Modulo principal: src/auth/admin
 * Rol del fichero: Archivo de soporte del dominio auth frontend. Participa en la implementacion actual de admin users.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/api/fetchJson.js
 *
 * Puntos de entrada / bloques principales:
 * - listAdminUsers()
 * - updateAdminUserOperationalStatus()
 * - updateAdminUserSection()
 * - updateAdminUserRoles()
 * - deleteAdminUser()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { fetchJson } from "../../../shared/api/fetchJson.js";

export async function listAdminUsers(limit = 100) {
  const result = await fetchJson(
    `/auth/admin/users?limit=${encodeURIComponent(limit)}`,
    {},
    "No se pudieron recuperar los usuarios."
  );

  return {
    items: result.data?.items ?? []
  };
}

export async function updateAdminUserOperationalStatus({ userId, operationalStatusCode }) {
  return fetchJson(
    `/auth/admin/users/${userId}/operational-status`,
    {
      method: "PATCH",
      body: JSON.stringify({ operationalStatusCode })
    },
    "No se pudo actualizar el estado operativo."
  );
}

export async function updateAdminUserSection({ userId, section }) {
  return fetchJson(
    `/auth/admin/users/${userId}/section`,
    {
      method: "PATCH",
      body: JSON.stringify({ section })
    },
    "No se pudo actualizar la seccion."
  );
}

export async function updateAdminUserRoles({ userId, roleCodes }) {
  return fetchJson(
    `/auth/admin/users/${userId}/roles`,
    {
      method: "PATCH",
      body: JSON.stringify({ roleCodes })
    },
    "No se pudieron actualizar los roles."
  );
}

export async function deleteAdminUser({ userId }) {
  return fetchJson(
    `/auth/admin/users/${userId}`,
    {
      method: "DELETE"
    },
    "No se pudo eliminar el usuario."
  );
}
