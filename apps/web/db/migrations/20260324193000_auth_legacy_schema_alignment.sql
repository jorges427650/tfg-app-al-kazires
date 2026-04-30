/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260324193000_auth_legacy_schema_alignment.sql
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
      AND COLUMN_NAME = 'user_id'
  ) = 0,
  'ALTER TABLE users ADD COLUMN user_id CHAR(36) NULL',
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
      AND COLUMN_NAME = 'full_name'
  ) = 0,
  'ALTER TABLE users ADD COLUMN full_name VARCHAR(120) NULL',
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
      AND COLUMN_NAME = 'section_code'
  ) = 0,
  'ALTER TABLE users ADD COLUMN section_code VARCHAR(32) NULL',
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
      AND COLUMN_NAME = 'is_active'
  ) = 0,
  'ALTER TABLE users ADD COLUMN is_active BOOLEAN NULL',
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
      AND COLUMN_NAME = 'password_hash'
  ) = 0,
  'ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) NULL',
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
      AND COLUMN_NAME = 'password_set_at'
  ) = 0,
  'ALTER TABLE users ADD COLUMN password_set_at DATETIME NULL',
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
      AND COLUMN_NAME = 'email_verified_at'
  ) = 0,
  'ALTER TABLE users ADD COLUMN email_verified_at DATETIME NULL',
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
      AND COLUMN_NAME = 'birth_date'
  ) = 0,
  'ALTER TABLE users ADD COLUMN birth_date DATE NULL',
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
      AND COLUMN_NAME = 'profile_photo_data_url'
  ) = 0,
  'ALTER TABLE users ADD COLUMN profile_photo_data_url MEDIUMTEXT NULL',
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
      AND COLUMN_NAME = 'deleted_at'
  ) = 0,
  'ALTER TABLE users ADD COLUMN deleted_at DATETIME NULL',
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
      AND COLUMN_NAME = 'deletion_reason'
  ) = 0,
  'ALTER TABLE users ADD COLUMN deletion_reason TEXT NULL',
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
      AND COLUMN_NAME = 'created_at'
  ) = 0,
  'ALTER TABLE users ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP',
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
      AND COLUMN_NAME = 'updated_at'
  ) = 0,
  'ALTER TABLE users ADD COLUMN updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE users
SET user_id = UUID()
WHERE user_id IS NULL OR user_id = '';

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'username'
  ) = 1,
  'UPDATE users SET full_name = COALESCE(NULLIF(full_name, ''''), NULLIF(username, ''''), email) WHERE full_name IS NULL OR full_name = ''''',
  'UPDATE users SET full_name = COALESCE(NULLIF(full_name, ''''), email) WHERE full_name IS NULL OR full_name = '''''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE users
SET section_code = 'kraal'
WHERE section_code IS NULL OR section_code = '';

SET @sql = CASE
  WHEN (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'status'
  ) = 1
   AND (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'approval_status'
  ) = 1 THEN
    'UPDATE users SET is_active = CASE WHEN LOWER(COALESCE(status, '''')) IN (''inactive'', ''disabled'', ''deleted'', ''blocked'', ''rejected'') THEN FALSE WHEN LOWER(COALESCE(approval_status, '''')) IN (''rejected'', ''denied'') THEN FALSE ELSE TRUE END WHERE is_active IS NULL'
  WHEN (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'status'
  ) = 1 THEN
    'UPDATE users SET is_active = CASE WHEN LOWER(COALESCE(status, '''')) IN (''inactive'', ''disabled'', ''deleted'', ''blocked'', ''rejected'') THEN FALSE ELSE TRUE END WHERE is_active IS NULL'
  WHEN (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'approval_status'
  ) = 1 THEN
    'UPDATE users SET is_active = CASE WHEN LOWER(COALESCE(approval_status, '''')) IN (''rejected'', ''denied'') THEN FALSE ELSE TRUE END WHERE is_active IS NULL'
  ELSE
    'UPDATE users SET is_active = TRUE WHERE is_active IS NULL'
END;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'roles'
      AND COLUMN_NAME = 'created_at'
  ) = 0,
  'ALTER TABLE roles ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE roles
SET name = CASE code
  WHEN 'SCOUTER' THEN 'Scouter'
  WHEN 'COORD_SECCION' THEN 'Coordinador de seccion'
  WHEN 'COORD_GRUPO' THEN 'Coordinador de grupo'
  WHEN 'MERCH' THEN 'Merch'
  WHEN 'ADMIN' THEN 'Admin'
  ELSE COALESCE(NULLIF(name, ''), code)
END
WHERE name IS NULL OR name = '' OR LOWER(name) IN ('coord_seccion', 'coord_grupo', 'merch_manager', 'merch', 'admin', 'scouter');

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_roles'
      AND COLUMN_NAME = 'role_id'
  ) = 0,
  'ALTER TABLE user_roles ADD COLUMN role_id CHAR(36) NULL',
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
      AND TABLE_NAME = 'user_roles'
      AND COLUMN_NAME = 'created_at'
  ) = 0,
  'ALTER TABLE user_roles ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP',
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
      AND TABLE_NAME = 'user_roles'
      AND COLUMN_NAME = 'role_code'
  ) = 1,
  'UPDATE user_roles ur INNER JOIN roles r ON r.code = ur.role_code SET ur.role_id = r.role_id WHERE ur.role_id IS NULL OR ur.role_id = ''''',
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
      AND TABLE_NAME = 'email_verification_codes'
      AND COLUMN_NAME = 'requested_birth_date'
  ) = 0,
  'ALTER TABLE email_verification_codes ADD COLUMN requested_birth_date DATE NULL',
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
      AND TABLE_NAME = 'email_verification_codes'
      AND COLUMN_NAME = 'requested_profile_photo_data_url'
  ) = 0,
  'ALTER TABLE email_verification_codes ADD COLUMN requested_profile_photo_data_url MEDIUMTEXT NULL',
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
      AND TABLE_NAME = 'email_verification_codes'
      AND COLUMN_NAME = 'legal_accepted_at'
  ) = 0,
  'ALTER TABLE email_verification_codes ADD COLUMN legal_accepted_at DATETIME NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE email_verification_codes
SET legal_accepted_at = COALESCE(legal_accepted_at, created_at, CURRENT_TIMESTAMP)
WHERE legal_accepted_at IS NULL;

-- migrate:down

SELECT 1;
