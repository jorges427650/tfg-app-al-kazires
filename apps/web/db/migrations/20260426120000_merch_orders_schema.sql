/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260426120000_merch_orders_schema.sql
 * Modulo principal: db
 * Rol del fichero: Migracion SQL del dominio merch. Crea la persistencia de pedidos, lineas, estados y disputas/devoluciones.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-26
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
-- migrate:up

CREATE TABLE IF NOT EXISTS merch_orders (
  order_id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'recibido',
  total_coins INT UNSIGNED NOT NULL DEFAULT 0,
  total_quantity INT UNSIGNED NOT NULL DEFAULT 0,
  notes VARCHAR(500) NOT NULL DEFAULT '',
  dispute_reason VARCHAR(500) NULL,
  dispute_opened_at DATETIME(3) NULL,
  received_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  prepared_at DATETIME(3) NULL,
  delivered_at DATETIME(3) NULL,
  created_by CHAR(36) NULL,
  updated_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_merch_orders_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_merch_orders_created_by
    FOREIGN KEY (created_by) REFERENCES users (user_id)
    ON DELETE SET NULL,
  CONSTRAINT fk_merch_orders_updated_by
    FOREIGN KEY (updated_by) REFERENCES users (user_id)
    ON DELETE SET NULL,
  CONSTRAINT chk_merch_orders_status
    CHECK (status IN ('recibido', 'preparado', 'entregado'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS merch_order_lines (
  line_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id CHAR(36) NOT NULL,
  item_id VARCHAR(64) NULL,
  item_name VARCHAR(160) NOT NULL,
  color_id VARCHAR(40) NOT NULL DEFAULT '',
  color_label VARCHAR(80) NOT NULL DEFAULT '',
  swatch VARCHAR(7) NOT NULL DEFAULT '',
  size VARCHAR(12) NOT NULL,
  photo_url VARCHAR(1000) NOT NULL DEFAULT '',
  unit_price_coins INT UNSIGNED NOT NULL DEFAULT 0,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  line_total_coins INT UNSIGNED NOT NULL DEFAULT 0,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_merch_order_lines_order
    FOREIGN KEY (order_id) REFERENCES merch_orders (order_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_merch_order_lines_item
    FOREIGN KEY (item_id) REFERENCES merch_items (item_id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'merch_orders'
      AND INDEX_NAME = 'idx_merch_orders_user_created'
  ) = 0,
  'ALTER TABLE merch_orders ADD KEY idx_merch_orders_user_created (user_id, created_at)',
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
      AND TABLE_NAME = 'merch_orders'
      AND INDEX_NAME = 'idx_merch_orders_status_created'
  ) = 0,
  'ALTER TABLE merch_orders ADD KEY idx_merch_orders_status_created (status, created_at)',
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
      AND TABLE_NAME = 'merch_order_lines'
      AND INDEX_NAME = 'idx_merch_order_lines_order_sort'
  ) = 0,
  'ALTER TABLE merch_order_lines ADD KEY idx_merch_order_lines_order_sort (order_id, sort_order, line_id)',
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
      AND TABLE_NAME = 'merch_order_lines'
      AND INDEX_NAME = 'idx_merch_order_lines_item'
  ) = 0,
  'ALTER TABLE merch_order_lines ADD KEY idx_merch_order_lines_item (item_id)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- migrate:down

-- Los pedidos son datos operativos; no se elimina informacion historica en rollback.
