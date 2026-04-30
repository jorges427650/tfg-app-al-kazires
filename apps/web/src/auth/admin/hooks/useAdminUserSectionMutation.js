/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/admin/hooks/useAdminUserSectionMutation.js
 * Modulo principal: src/auth/admin
 * Rol del fichero: Hook especializado del dominio auth frontend. Encapsula estado, queries o mutaciones relacionadas con use admin user section mutation.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/admin/api/adminUsers.js
 * - apps/web/src/auth/admin/hooks/useAdminUsersMutation.js
 *
 * Puntos de entrada / bloques principales:
 * - useAdminUserSectionMutation()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { updateAdminUserSection } from "../api/adminUsers.js";
import { useAdminUsersMutation } from "./useAdminUsersMutation.js";

export function useAdminUserSectionMutation() {
  return useAdminUsersMutation(updateAdminUserSection);
}
