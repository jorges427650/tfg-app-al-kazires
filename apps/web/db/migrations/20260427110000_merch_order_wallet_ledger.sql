/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260427110000_merch_order_wallet_ledger.sql
 * Modulo principal: db
 * Rol del fichero: Migracion SQL del dominio merch/wallet. Vincula cargos de
 * coins a pedidos para que el checkout sea auditable e idempotente.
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

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_coin_ledger'
      AND COLUMN_NAME = 'merch_order_id'
  ) = 0,
  'ALTER TABLE user_coin_ledger ADD COLUMN merch_order_id CHAR(36) NULL AFTER attendance_id',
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
      AND INDEX_NAME = 'uq_user_coin_ledger_merch_order'
  ) = 0,
  'ALTER TABLE user_coin_ledger ADD UNIQUE KEY uq_user_coin_ledger_merch_order (merch_order_id)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_coin_ledger'
      AND CONSTRAINT_NAME = 'fk_user_coin_ledger_merch_order'
  ) = 0,
  'ALTER TABLE user_coin_ledger ADD CONSTRAINT fk_user_coin_ledger_merch_order FOREIGN KEY (merch_order_id) REFERENCES merch_orders (order_id) ON DELETE SET NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- migrate:down

-- El ledger de coins es historico; no se elimina trazabilidad en rollback.
