/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260427170000_notifications_schema.sql
 * Modulo principal: db
 * Rol del fichero: Migracion SQL del dominio notificaciones. Crea avisos
 * persistentes, suscripciones push y estado runtime para SSE.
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

CREATE TABLE IF NOT EXISTS notifications (
  notification_id CHAR(36) NOT NULL PRIMARY KEY,
  recipient_user_id CHAR(36) NOT NULL,
  type VARCHAR(64) NOT NULL,
  title VARCHAR(160) NOT NULL,
  body VARCHAR(500) NOT NULL,
  target_path VARCHAR(500) NOT NULL DEFAULT '/',
  metadata_json LONGTEXT NOT NULL,
  dedupe_key VARCHAR(190) NOT NULL,
  read_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_notifications_recipient
    FOREIGN KEY (recipient_user_id) REFERENCES users (user_id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'notifications'
      AND INDEX_NAME = 'uq_notifications_recipient_dedupe'
  ) = 0,
  'ALTER TABLE notifications ADD UNIQUE KEY uq_notifications_recipient_dedupe (recipient_user_id, dedupe_key)',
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
      AND TABLE_NAME = 'notifications'
      AND INDEX_NAME = 'idx_notifications_recipient_created'
  ) = 0,
  'ALTER TABLE notifications ADD KEY idx_notifications_recipient_created (recipient_user_id, created_at)',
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
      AND TABLE_NAME = 'notifications'
      AND INDEX_NAME = 'idx_notifications_recipient_read'
  ) = 0,
  'ALTER TABLE notifications ADD KEY idx_notifications_recipient_read (recipient_user_id, read_at, created_at)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS push_subscriptions (
  subscription_id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  endpoint_hash CHAR(64) NOT NULL,
  endpoint VARCHAR(1000) NOT NULL,
  p256dh_key VARCHAR(255) NOT NULL,
  auth_key VARCHAR(255) NOT NULL,
  user_agent VARCHAR(255) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  last_seen_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  revoked_at DATETIME(3) NULL,
  CONSTRAINT fk_push_subscriptions_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'push_subscriptions'
      AND INDEX_NAME = 'uq_push_subscriptions_endpoint_hash'
  ) = 0,
  'ALTER TABLE push_subscriptions ADD UNIQUE KEY uq_push_subscriptions_endpoint_hash (endpoint_hash)',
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
      AND TABLE_NAME = 'push_subscriptions'
      AND INDEX_NAME = 'idx_push_subscriptions_user_active'
  ) = 0,
  'ALTER TABLE push_subscriptions ADD KEY idx_push_subscriptions_user_active (user_id, revoked_at, last_seen_at)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS notification_runtime_state (
  state_id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  notifications_version BIGINT UNSIGNED NOT NULL DEFAULT 0,
  last_changed_at DATETIME(3) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO notification_runtime_state (
  state_id,
  notifications_version,
  last_changed_at
)
SELECT 1, 0, NULL
WHERE NOT EXISTS (
  SELECT 1
  FROM notification_runtime_state
  WHERE state_id = 1
);

-- migrate:down

-- Las notificaciones son historico operativo; no se elimina informacion en rollback.
