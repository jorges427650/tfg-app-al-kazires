/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260409120000_merch_schema.sql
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

CREATE TABLE IF NOT EXISTS merch_items (
  item_id VARCHAR(64) NOT NULL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  short_name VARCHAR(80) NOT NULL,
  collection_label VARCHAR(80) NOT NULL,
  spotlight_label VARCHAR(40) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  price_coins INT UNSIGNED NOT NULL DEFAULT 0,
  overview VARCHAR(280) NOT NULL,
  story TEXT NOT NULL,
  description TEXT NOT NULL,
  availability_label VARCHAR(120) NOT NULL,
  return_policy_label VARCHAR(120) NOT NULL,
  material_and_care TEXT NOT NULL,
  fit_and_size TEXT NOT NULL,
  badges_json LONGTEXT NOT NULL,
  fit_tags_json LONGTEXT NOT NULL,
  specifications_json LONGTEXT NOT NULL,
  artwork_json LONGTEXT NOT NULL,
  color_variants_json LONGTEXT NOT NULL,
  size_options_json LONGTEXT NOT NULL,
  length_options_json LONGTEXT NOT NULL,
  inventory_json LONGTEXT NOT NULL,
  default_size VARCHAR(12) NOT NULL,
  default_length VARCHAR(12) NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by CHAR(36) NULL,
  updated_by CHAR(36) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_merch_items_created_by
    FOREIGN KEY (created_by) REFERENCES users (user_id)
    ON DELETE SET NULL,
  CONSTRAINT fk_merch_items_updated_by
    FOREIGN KEY (updated_by) REFERENCES users (user_id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS merch_wishlist_entries (
  user_id CHAR(36) NOT NULL,
  item_id VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, item_id),
  CONSTRAINT fk_merch_wishlist_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_merch_wishlist_item
    FOREIGN KEY (item_id) REFERENCES merch_items (item_id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS merch_runtime_state (
  state_id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  catalog_seeded_at DATETIME NULL,
  items_version BIGINT UNSIGNED NOT NULL DEFAULT 0,
  last_changed_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'merch_items'
      AND INDEX_NAME = 'idx_merch_items_published_sort'
  ) = 0,
  'ALTER TABLE merch_items ADD KEY idx_merch_items_published_sort (is_published, sort_order, updated_at)',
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
      AND TABLE_NAME = 'merch_wishlist_entries'
      AND INDEX_NAME = 'idx_merch_wishlist_item'
  ) = 0,
  'ALTER TABLE merch_wishlist_entries ADD KEY idx_merch_wishlist_item (item_id)',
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
      AND TABLE_NAME = 'merch_wishlist_entries'
      AND INDEX_NAME = 'idx_merch_wishlist_user_created'
  ) = 0,
  'ALTER TABLE merch_wishlist_entries ADD KEY idx_merch_wishlist_user_created (user_id, created_at)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

INSERT INTO merch_runtime_state (
  state_id,
  catalog_seeded_at,
  items_version,
  last_changed_at
)
SELECT 1, NULL, 0, NULL
WHERE NOT EXISTS (
  SELECT 1
  FROM merch_runtime_state
  WHERE state_id = 1
);

-- migrate:down

-- Merch catalog, stock and wishlist are now part of the dbmate-managed schema.
-- This migration intentionally avoids destructive rollback.
