/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260327110000_wallet_and_profile_activity.sql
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
      AND COLUMN_NAME = 'coin_balance'
  ) = 0,
  'ALTER TABLE users ADD COLUMN coin_balance INT UNSIGNED NOT NULL DEFAULT 0',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS user_coin_ledger (
  entry_id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  delta_coins INT NOT NULL,
  reason_code VARCHAR(32) NOT NULL,
  event_id CHAR(36) NULL,
  attendance_id CHAR(36) NULL,
  description VARCHAR(160) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_coin_ledger_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_user_coin_ledger_event
    FOREIGN KEY (event_id) REFERENCES events (event_id)
    ON DELETE SET NULL,
  CONSTRAINT fk_user_coin_ledger_attendance
    FOREIGN KEY (attendance_id) REFERENCES event_attendances (attendance_id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_coin_ledger'
      AND INDEX_NAME = 'idx_user_coin_ledger_user_created'
  ) = 0,
  'ALTER TABLE user_coin_ledger ADD KEY idx_user_coin_ledger_user_created (user_id, created_at)',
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
      AND TABLE_NAME = 'user_coin_ledger'
      AND INDEX_NAME = 'uq_user_coin_ledger_attendance'
  ) = 0,
  'ALTER TABLE user_coin_ledger ADD UNIQUE KEY uq_user_coin_ledger_attendance (attendance_id)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

INSERT INTO user_coin_ledger (
  entry_id,
  user_id,
  delta_coins,
  reason_code,
  event_id,
  attendance_id,
  description,
  created_at
)
SELECT
  UUID(),
  a.user_id,
  e.coin_reward,
  'EVENT_ATTENDANCE',
  a.event_id,
  a.attendance_id,
  CONCAT('Asistencia confirmada: ', e.title),
  a.checked_in_at
FROM event_attendances a
INNER JOIN events e
  ON e.event_id = a.event_id
LEFT JOIN user_coin_ledger ledger
  ON ledger.attendance_id = a.attendance_id
WHERE ledger.attendance_id IS NULL;

UPDATE users u
LEFT JOIN (
  SELECT
    user_id,
    COALESCE(SUM(delta_coins), 0) AS totalCoins
  FROM user_coin_ledger
  GROUP BY user_id
) ledger_summary
  ON ledger_summary.user_id = u.user_id
SET u.coin_balance = COALESCE(ledger_summary.totalCoins, 0);

-- migrate:down

-- Wallet ledger and profile activity are now part of the dbmate-managed schema.
-- This migration intentionally avoids destructive rollback.
