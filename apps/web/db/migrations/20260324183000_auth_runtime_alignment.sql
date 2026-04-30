/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260324183000_auth_runtime_alignment.sql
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
      AND COLUMN_NAME = 'profile_banner_data_url'
  ) = 0,
  'ALTER TABLE users ADD COLUMN profile_banner_data_url MEDIUMTEXT NULL AFTER profile_photo_data_url',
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
      AND COLUMN_NAME = 'profile_status_text'
  ) = 0,
  'ALTER TABLE users ADD COLUMN profile_status_text VARCHAR(160) NULL AFTER profile_banner_data_url',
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
      AND COLUMN_NAME = 'operational_status_code'
  ) = 0,
  'ALTER TABLE users ADD COLUMN operational_status_code VARCHAR(32) NULL AFTER profile_status_text',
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
      AND COLUMN_NAME = 'notifications_email_enabled'
  ) = 0,
  'ALTER TABLE users ADD COLUMN notifications_email_enabled BOOLEAN NULL AFTER operational_status_code',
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
      AND COLUMN_NAME = 'notifications_event_updates_enabled'
  ) = 0,
  'ALTER TABLE users ADD COLUMN notifications_event_updates_enabled BOOLEAN NULL AFTER notifications_email_enabled',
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
      AND COLUMN_NAME = 'notifications_merch_updates_enabled'
  ) = 0,
  'ALTER TABLE users ADD COLUMN notifications_merch_updates_enabled BOOLEAN NULL AFTER notifications_event_updates_enabled',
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
      AND TABLE_NAME = 'user_sessions'
      AND COLUMN_NAME = 'user_agent'
  ) = 0,
  'ALTER TABLE user_sessions ADD COLUMN user_agent VARCHAR(255) NULL AFTER remember_me',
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
      AND TABLE_NAME = 'user_sessions'
      AND COLUMN_NAME = 'ip_address'
  ) = 0,
  'ALTER TABLE user_sessions ADD COLUMN ip_address VARCHAR(64) NULL AFTER user_agent',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE users
SET operational_status_code = CASE
  WHEN is_active = TRUE THEN 'ACTIVE'
  ELSE 'INACTIVE'
END
WHERE operational_status_code IS NULL
   OR operational_status_code = '';

UPDATE users
SET notifications_email_enabled = TRUE
WHERE notifications_email_enabled IS NULL;

UPDATE users
SET notifications_event_updates_enabled = TRUE
WHERE notifications_event_updates_enabled IS NULL;

UPDATE users
SET notifications_merch_updates_enabled = FALSE
WHERE notifications_merch_updates_enabled IS NULL;

ALTER TABLE users
  MODIFY COLUMN operational_status_code VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  MODIFY COLUMN notifications_email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  MODIFY COLUMN notifications_event_updates_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  MODIFY COLUMN notifications_merch_updates_enabled BOOLEAN NOT NULL DEFAULT FALSE;

-- migrate:down

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_sessions'
      AND COLUMN_NAME = 'ip_address'
  ) = 1,
  'ALTER TABLE user_sessions DROP COLUMN ip_address',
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
      AND TABLE_NAME = 'user_sessions'
      AND COLUMN_NAME = 'user_agent'
  ) = 1,
  'ALTER TABLE user_sessions DROP COLUMN user_agent',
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
      AND COLUMN_NAME = 'notifications_merch_updates_enabled'
  ) = 1,
  'ALTER TABLE users DROP COLUMN notifications_merch_updates_enabled',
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
      AND COLUMN_NAME = 'notifications_event_updates_enabled'
  ) = 1,
  'ALTER TABLE users DROP COLUMN notifications_event_updates_enabled',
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
      AND COLUMN_NAME = 'notifications_email_enabled'
  ) = 1,
  'ALTER TABLE users DROP COLUMN notifications_email_enabled',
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
      AND COLUMN_NAME = 'operational_status_code'
  ) = 1,
  'ALTER TABLE users DROP COLUMN operational_status_code',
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
      AND COLUMN_NAME = 'profile_status_text'
  ) = 1,
  'ALTER TABLE users DROP COLUMN profile_status_text',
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
      AND COLUMN_NAME = 'profile_banner_data_url'
  ) = 1,
  'ALTER TABLE users DROP COLUMN profile_banner_data_url',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
