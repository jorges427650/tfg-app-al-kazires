/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/admin/hooks/useAdminUserOperationalStatusMutation.js
 * Modulo principal: src/auth/admin
 * Rol del fichero: Hook especializado del dominio auth frontend. Encapsula estado, queries o mutaciones relacionadas con use admin user operational status mutation.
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
 * - useAdminUserOperationalStatusMutation()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { updateAdminUserOperationalStatus } from "../api/adminUsers.js";
import { useAdminUsersMutation } from "./useAdminUsersMutation.js";

export function useAdminUserOperationalStatusMutation() {
  return useAdminUsersMutation(updateAdminUserOperationalStatus);
}
