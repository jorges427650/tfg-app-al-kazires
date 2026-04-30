/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260428103000_normalize_operational_catalogs.sql
 * Modulo principal: db
 * Rol del fichero: Migracion SQL de normalizacion incremental. Formaliza catalogos
 * operativos, anade claves foraneas para codigos de dominio y regulariza ledger
 * de pedidos creado antes del cargo atomico de coins.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-28
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - Catalogos de secciones, tipos de evento, estados y motivos de ledger
 * - FKs de codigos operativos
 * - Backfill auditable de pedidos merch sin asiento de ledger
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
-- migrate:up

CREATE TABLE IF NOT EXISTS sections (
  section_code VARCHAR(32) NOT NULL PRIMARY KEY,
  label VARCHAR(80) NOT NULL,
  allows_event_scope BOOLEAN NOT NULL DEFAULT TRUE,
  allows_public_signup BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO sections (
  section_code,
  label,
  allows_event_scope,
  allows_public_signup,
  sort_order
) VALUES
  ('castores', 'Castores', TRUE, TRUE, 10),
  ('lobatos', 'Manada', TRUE, TRUE, 20),
  ('scouts', 'Scouts', TRUE, TRUE, 30),
  ('escultas', 'Escultas', TRUE, TRUE, 40),
  ('rovers', 'Rovers', TRUE, TRUE, 50),
  ('kraal', 'Kraal', TRUE, FALSE, 60),
  ('intendencia', 'Intendencia', FALSE, FALSE, 70),
  ('apoyo', 'Apoyo', FALSE, FALSE, 80)
ON DUPLICATE KEY UPDATE
  label = VALUES(label),
  allows_event_scope = VALUES(allows_event_scope),
  allows_public_signup = VALUES(allows_public_signup),
  sort_order = VALUES(sort_order);

CREATE TABLE IF NOT EXISTS event_types (
  event_type_code VARCHAR(32) NOT NULL PRIMARY KEY,
  label VARCHAR(80) NOT NULL,
  default_coin_reward INT UNSIGNED NOT NULL DEFAULT 100,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO event_types (
  event_type_code,
  label,
  default_coin_reward,
  sort_order
) VALUES
  ('REUNION_SABADO', 'Reunion sabado', 100, 10),
  ('ACAMPADA', 'Acampada', 140, 20),
  ('CAMPAMENTO', 'Campamento', 120, 30),
  ('FORMACION', 'Formacion', 110, 40),
  ('ACTIVIDAD_REGIONAL', 'Actividad regional', 130, 50),
  ('ACTIVIDAD_NACIONAL', 'Actividad nacional', 160, 60),
  ('OTRA', 'Otra actividad', 100, 70)
ON DUPLICATE KEY UPDATE
  label = VALUES(label),
  default_coin_reward = VALUES(default_coin_reward),
  sort_order = VALUES(sort_order);

CREATE TABLE IF NOT EXISTS operational_statuses (
  operational_status_code VARCHAR(32) NOT NULL PRIMARY KEY,
  label VARCHAR(80) NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO operational_statuses (
  operational_status_code,
  label,
  sort_order
) VALUES
  ('ACTIVE', 'Activo', 10),
  ('PAUSED', 'En pausa', 20),
  ('INACTIVE', 'No operativo', 30)
ON DUPLICATE KEY UPDATE
  label = VALUES(label),
  sort_order = VALUES(sort_order);

CREATE TABLE IF NOT EXISTS merch_order_statuses (
  status_code VARCHAR(20) NOT NULL PRIMARY KEY,
  label VARCHAR(80) NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO merch_order_statuses (
  status_code,
  label,
  sort_order
) VALUES
  ('recibido', 'Recibido', 10),
  ('preparado', 'Preparado', 20),
  ('entregado', 'Entregado', 30)
ON DUPLICATE KEY UPDATE
  label = VALUES(label),
  sort_order = VALUES(sort_order);

CREATE TABLE IF NOT EXISTS coin_reason_types (
  reason_code VARCHAR(32) NOT NULL PRIMARY KEY,
  label VARCHAR(120) NOT NULL,
  expected_direction ENUM('CREDIT', 'DEBIT', 'BOTH') NOT NULL DEFAULT 'BOTH',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO coin_reason_types (
  reason_code,
  label,
  expected_direction
) VALUES
  ('EVENT_ATTENDANCE', 'Asistencia a evento', 'CREDIT'),
  ('MERCH_ORDER', 'Canje de tienda', 'DEBIT'),
  ('LEDGER_BACKFILL', 'Regularizacion de saldo en desarrollo', 'CREDIT'),
  ('ADMIN_ADJUSTMENT', 'Ajuste administrativo', 'BOTH')
ON DUPLICATE KEY UPDATE
  label = VALUES(label),
  expected_direction = VALUES(expected_direction);

CREATE TABLE IF NOT EXISTS notification_types (
  notification_type VARCHAR(64) NOT NULL PRIMARY KEY,
  label VARCHAR(160) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO notification_types (
  notification_type,
  label
) VALUES
  ('EVENT_REMINDER_24H', 'Recordatorio de evento'),
  ('EVENT_ATTENDANCE_PIN_OPENED', 'PIN de asistencia abierto'),
  ('MERCH_ORDER_CREATED_USER', 'Pedido creado para usuario'),
  ('MERCH_ORDER_CREATED_STAFF', 'Pedido creado para equipo merch'),
  ('MERCH_ORDER_STATUS_CHANGED', 'Cambio de estado de pedido'),
  ('MERCH_ORDER_DISPUTE_OPENED', 'Disputa de pedido abierta'),
  ('ADMIN_USER_APPROVED', 'Usuario aprobado'),
  ('ADMIN_USER_DELETED', 'Usuario eliminado')
ON DUPLICATE KEY UPDATE
  label = VALUES(label);

INSERT INTO user_coin_ledger (
  entry_id,
  user_id,
  delta_coins,
  reason_code,
  description,
  created_at
)
SELECT
  UUID(),
  o.user_id,
  o.total_coins,
  'LEDGER_BACKFILL',
  CONCAT('Regularizacion desarrollo previa al pedido ', UPPER(LEFT(o.order_id, 8))),
  DATE_SUB(o.created_at, INTERVAL 1 SECOND)
FROM merch_orders o
WHERE o.total_coins > 0
  AND NOT EXISTS (
    SELECT 1
    FROM user_coin_ledger existing_debit
    WHERE existing_debit.merch_order_id = o.order_id
      AND existing_debit.reason_code = 'MERCH_ORDER'
  )
  AND NOT EXISTS (
    SELECT 1
    FROM user_coin_ledger existing_backfill
    WHERE existing_backfill.user_id = o.user_id
      AND existing_backfill.reason_code = 'LEDGER_BACKFILL'
      AND existing_backfill.description = CONCAT('Regularizacion desarrollo previa al pedido ', UPPER(LEFT(o.order_id, 8)))
  );

INSERT INTO user_coin_ledger (
  entry_id,
  user_id,
  delta_coins,
  reason_code,
  merch_order_id,
  description,
  created_at
)
SELECT
  UUID(),
  o.user_id,
  -o.total_coins,
  'MERCH_ORDER',
  o.order_id,
  CONCAT('Canje tienda: pedido ', UPPER(LEFT(o.order_id, 8))),
  o.created_at
FROM merch_orders o
WHERE o.total_coins > 0
  AND NOT EXISTS (
    SELECT 1
    FROM user_coin_ledger existing_debit
    WHERE existing_debit.merch_order_id = o.order_id
      AND existing_debit.reason_code = 'MERCH_ORDER'
  );

UPDATE users u
LEFT JOIN (
  SELECT
    user_id,
    COALESCE(SUM(delta_coins), 0) AS ledger_balance
  FROM user_coin_ledger
  GROUP BY user_id
) ledger_summary
  ON ledger_summary.user_id = u.user_id
SET u.coin_balance = GREATEST(COALESCE(ledger_summary.ledger_balance, 0), 0);

ALTER TABLE users
  ADD CONSTRAINT fk_users_section
    FOREIGN KEY (section_code) REFERENCES sections (section_code),
  ADD CONSTRAINT fk_users_operational_status
    FOREIGN KEY (operational_status_code) REFERENCES operational_statuses (operational_status_code);

ALTER TABLE registration_requests
  ADD CONSTRAINT fk_registration_requests_section
    FOREIGN KEY (requested_section_code) REFERENCES sections (section_code);

ALTER TABLE email_verification_codes
  ADD CONSTRAINT fk_email_verification_section
    FOREIGN KEY (requested_section_code) REFERENCES sections (section_code);

ALTER TABLE events
  ADD CONSTRAINT fk_events_section_scope
    FOREIGN KEY (section_scope_code) REFERENCES sections (section_code),
  ADD CONSTRAINT fk_events_event_type
    FOREIGN KEY (event_type) REFERENCES event_types (event_type_code),
  ADD CONSTRAINT chk_events_time_order
    CHECK (ends_at >= starts_at),
  ADD CONSTRAINT chk_events_coin_reward_non_negative
    CHECK (coin_reward >= 0);

ALTER TABLE merch_orders
  ADD CONSTRAINT fk_merch_orders_status
    FOREIGN KEY (status) REFERENCES merch_order_statuses (status_code),
  ADD CONSTRAINT chk_merch_orders_totals_non_negative
    CHECK (total_coins >= 0 AND total_quantity >= 0),
  ADD CONSTRAINT chk_merch_orders_dispute_requires_reason
    CHECK (dispute_opened_at IS NULL OR (dispute_reason IS NOT NULL AND dispute_reason <> ''));

ALTER TABLE merch_order_lines
  ADD CONSTRAINT chk_merch_order_lines_totals
    CHECK (
      unit_price_coins >= 0
      AND quantity > 0
      AND line_total_coins = unit_price_coins * quantity
    );

ALTER TABLE user_coin_ledger
  ADD CONSTRAINT fk_user_coin_ledger_reason
    FOREIGN KEY (reason_code) REFERENCES coin_reason_types (reason_code),
  ADD CONSTRAINT chk_user_coin_ledger_delta_non_zero
    CHECK (delta_coins <> 0);

ALTER TABLE notifications
  ADD CONSTRAINT fk_notifications_type
    FOREIGN KEY (type) REFERENCES notification_types (notification_type);

DROP TABLE IF EXISTS legal_documents;

-- migrate:down

-- La normalizacion protege integridad operativa y no se revierte automaticamente.
-- En entornos de desarrollo se recomienda recrear la base si se necesita volver
-- al esquema anterior.

