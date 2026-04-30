/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260324223000_auth_performance_indexes.sql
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
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND INDEX_NAME = 'idx_users_deleted_full_name'
  ) = 0,
  'ALTER TABLE users ADD INDEX idx_users_deleted_full_name (deleted_at, full_name)',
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
      AND INDEX_NAME = 'idx_user_sessions_user_revoked_expires_last_seen'
  ) = 0,
  'ALTER TABLE user_sessions ADD INDEX idx_user_sessions_user_revoked_expires_last_seen (user_id, revoked_at, expires_at, last_seen_at, created_at)',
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
      AND TABLE_NAME = 'password_setup_tokens'
      AND INDEX_NAME = 'idx_password_setup_tokens_user_active'
  ) = 0,
  'ALTER TABLE password_setup_tokens ADD INDEX idx_password_setup_tokens_user_active (user_id, used_at, revoked_at)',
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
      AND TABLE_NAME = 'password_reset_tokens'
      AND INDEX_NAME = 'idx_password_reset_tokens_user_active'
  ) = 0,
  'ALTER TABLE password_reset_tokens ADD INDEX idx_password_reset_tokens_user_active (user_id, used_at, revoked_at)',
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
      AND INDEX_NAME = 'idx_email_verification_codes_email_active_created'
  ) = 0,
  'ALTER TABLE email_verification_codes ADD INDEX idx_email_verification_codes_email_active_created (email, consumed_at, revoked_at, created_at)',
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
      AND TABLE_NAME = 'registration_requests'
      AND INDEX_NAME = 'idx_registration_requests_status_created'
  ) = 0,
  'ALTER TABLE registration_requests ADD INDEX idx_registration_requests_status_created (status, created_at)',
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
      AND TABLE_NAME = 'registration_requests'
      AND INDEX_NAME = 'idx_registration_requests_status_section'
  ) = 0,
  'ALTER TABLE registration_requests ADD INDEX idx_registration_requests_status_section (status, requested_section_code)',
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
      AND TABLE_NAME = 'registration_requests'
      AND INDEX_NAME = 'idx_registration_requests_status_section'
  ) = 1,
  'ALTER TABLE registration_requests DROP INDEX idx_registration_requests_status_section',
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
      AND TABLE_NAME = 'registration_requests'
      AND INDEX_NAME = 'idx_registration_requests_status_created'
  ) = 1,
  'ALTER TABLE registration_requests DROP INDEX idx_registration_requests_status_created',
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
      AND INDEX_NAME = 'idx_email_verification_codes_email_active_created'
  ) = 1,
  'ALTER TABLE email_verification_codes DROP INDEX idx_email_verification_codes_email_active_created',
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
      AND TABLE_NAME = 'password_reset_tokens'
      AND INDEX_NAME = 'idx_password_reset_tokens_user_active'
  ) = 1,
  'ALTER TABLE password_reset_tokens DROP INDEX idx_password_reset_tokens_user_active',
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
      AND TABLE_NAME = 'password_setup_tokens'
      AND INDEX_NAME = 'idx_password_setup_tokens_user_active'
  ) = 1,
  'ALTER TABLE password_setup_tokens DROP INDEX idx_password_setup_tokens_user_active',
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
      AND INDEX_NAME = 'idx_user_sessions_user_revoked_expires_last_seen'
  ) = 1,
  'ALTER TABLE user_sessions DROP INDEX idx_user_sessions_user_revoked_expires_last_seen',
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
      AND TABLE_NAME = 'users'
      AND INDEX_NAME = 'idx_users_deleted_full_name'
  ) = 1,
  'ALTER TABLE users DROP INDEX idx_users_deleted_full_name',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
