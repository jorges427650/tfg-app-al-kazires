/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260410124500_runtime_database_optimization.sql
 * Modulo principal: db
 * Rol del fichero: Migracion o script SQL del proyecto. Ajusta el esquema, datos semilla o indices necesarios para sostener el estado actual de la aplicacion.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
-- migrate:up

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'last_active_at'
  ) = 0,
  'ALTER TABLE users ADD COLUMN last_active_at DATETIME NULL AFTER deletion_reason',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'last_active_at'
  ) = 1
  AND (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_sessions'
  ) = 1,
  '
    UPDATE users u
    LEFT JOIN (
      SELECT
        user_id,
        MAX(last_seen_at) AS lastActiveAt
      FROM user_sessions
      GROUP BY user_id
    ) session_activity
      ON session_activity.user_id = u.user_id
    SET u.last_active_at = CASE
      WHEN session_activity.lastActiveAt IS NULL THEN u.last_active_at
      WHEN u.last_active_at IS NULL OR u.last_active_at < session_activity.lastActiveAt
        THEN session_activity.lastActiveAt
      ELSE u.last_active_at
    END
  ',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'email_verification_codes'
      AND INDEX_NAME = 'idx_email_verification_codes_email_created'
  ) = 0,
  'ALTER TABLE email_verification_codes ADD INDEX idx_email_verification_codes_email_created (email, created_at)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'merch_items'
      AND INDEX_NAME = 'idx_merch_items_admin_sort'
  ) = 0,
  'ALTER TABLE merch_items ADD INDEX idx_merch_items_admin_sort (sort_order, updated_at)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_sessions'
      AND INDEX_NAME = 'idx_user_sessions_user_id'
  ) = 1
  AND (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_sessions'
      AND INDEX_NAME = 'idx_user_sessions_user_revoked_expires_last_seen'
  ) = 5,
  'ALTER TABLE user_sessions DROP INDEX idx_user_sessions_user_id',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'email_verification_codes'
      AND INDEX_NAME = 'idx_email_verification_email'
  ) = 1
  AND (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'email_verification_codes'
      AND INDEX_NAME = 'idx_email_verification_codes_email_created'
  ) = 2,
  'ALTER TABLE email_verification_codes DROP INDEX idx_email_verification_email',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- migrate:down

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'email_verification_codes'
      AND INDEX_NAME = 'idx_email_verification_email'
  ) = 0,
  'ALTER TABLE email_verification_codes ADD INDEX idx_email_verification_email (email)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_sessions'
      AND INDEX_NAME = 'idx_user_sessions_user_id'
  ) = 0,
  'ALTER TABLE user_sessions ADD INDEX idx_user_sessions_user_id (user_id)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'merch_items'
      AND INDEX_NAME = 'idx_merch_items_admin_sort'
  ) = 1,
  'ALTER TABLE merch_items DROP INDEX idx_merch_items_admin_sort',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'email_verification_codes'
      AND INDEX_NAME = 'idx_email_verification_codes_email_created'
  ) = 2,
  'ALTER TABLE email_verification_codes DROP INDEX idx_email_verification_codes_email_created',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- The last_active_at backfill is intentionally preserved on rollback to avoid data loss.
