/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260427200000_notification_push_config.sql
 * Modulo principal: db
 * Rol del fichero: Migracion SQL del dominio notificaciones. Persiste configuracion Web Push generada por el servidor cuando no hay VAPID en entorno.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-27
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
-- migrate:up

CREATE TABLE IF NOT EXISTS notification_push_config (
  config_key VARCHAR(64) NOT NULL PRIMARY KEY,
  config_value TEXT NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- migrate:down

-- Configuracion operativa de push; no se elimina informacion en rollback.
