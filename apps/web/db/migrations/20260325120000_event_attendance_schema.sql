/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260325120000_event_attendance_schema.sql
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

CREATE TABLE IF NOT EXISTS event_attendance_pins (
  event_id CHAR(36) NOT NULL PRIMARY KEY,
  pin_code CHAR(6) NULL,
  pin_version INT UNSIGNED NOT NULL DEFAULT 0,
  opened_by_user_id CHAR(36) NULL,
  opened_at DATETIME NULL,
  expires_at DATETIME NULL,
  revoked_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_event_attendance_pins_event
    FOREIGN KEY (event_id) REFERENCES events (event_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_event_attendance_pins_opened_by
    FOREIGN KEY (opened_by_user_id) REFERENCES users (user_id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS event_attendances (
  attendance_id CHAR(36) NOT NULL PRIMARY KEY,
  event_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  check_in_pin_version INT UNSIGNED NOT NULL,
  source VARCHAR(24) NOT NULL DEFAULT 'APP_PIN',
  checked_in_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_event_attendances_event
    FOREIGN KEY (event_id) REFERENCES events (event_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_event_attendances_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'event_attendance_pins'
      AND INDEX_NAME = 'idx_event_attendance_pins_expires_at'
  ) = 0,
  'ALTER TABLE event_attendance_pins ADD KEY idx_event_attendance_pins_expires_at (expires_at)',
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
      AND TABLE_NAME = 'event_attendances'
      AND INDEX_NAME = 'uq_event_attendances_event_user'
  ) = 0,
  'ALTER TABLE event_attendances ADD UNIQUE KEY uq_event_attendances_event_user (event_id, user_id)',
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
      AND TABLE_NAME = 'event_attendances'
      AND INDEX_NAME = 'idx_event_attendances_event_checked_in'
  ) = 0,
  'ALTER TABLE event_attendances ADD KEY idx_event_attendances_event_checked_in (event_id, checked_in_at)',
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
      AND TABLE_NAME = 'event_attendances'
      AND INDEX_NAME = 'idx_event_attendances_user_checked_in'
  ) = 0,
  'ALTER TABLE event_attendances ADD KEY idx_event_attendances_user_checked_in (user_id, checked_in_at)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- migrate:down

-- Event attendance is now part of the dbmate-managed schema.
-- This migration intentionally avoids destructive rollback.
