/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260320010100_auth_seed_catalogs.sql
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
      AND TABLE_NAME = 'roles'
      AND COLUMN_NAME = 'role_id'
  ) = 0,
  'ALTER TABLE roles ADD COLUMN role_id CHAR(36) NULL',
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
      AND TABLE_NAME = 'roles'
      AND COLUMN_NAME = 'code'
  ) = 0,
  'ALTER TABLE roles ADD COLUMN code VARCHAR(32) NULL',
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
      AND TABLE_NAME = 'roles'
      AND COLUMN_NAME = 'name'
  ) = 0,
  'ALTER TABLE roles ADD COLUMN name VARCHAR(120) NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE roles
SET role_id = UUID()
WHERE role_id IS NULL OR role_id = '';

UPDATE roles
SET code = CASE
  WHEN LOWER(COALESCE(name, '')) = 'admin' THEN 'ADMIN'
  WHEN LOWER(COALESCE(name, '')) = 'scouter' THEN 'SCOUTER'
  WHEN LOWER(COALESCE(name, '')) = 'merch_manager' THEN 'MERCH'
  WHEN LOWER(COALESCE(name, '')) = 'merch' THEN 'MERCH'
  WHEN LOWER(COALESCE(name, '')) = 'coord_grupo' THEN 'COORD_GRUPO'
  WHEN LOWER(COALESCE(name, '')) = 'coord_seccion' THEN 'COORD_SECCION'
  ELSE UPPER(TRIM(COALESCE(name, '')))
END
WHERE code IS NULL OR code = '';

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'roles'
      AND COLUMN_NAME = 'id'
  ) = 1,
  'INSERT INTO roles (id, role_id, code, name)
   SELECT next_role_id, ''3d2f7d6c-2f4d-4b2b-93d5-4c9c5c8b1001'', ''SCOUTER'', ''Scouter''
   FROM (SELECT COALESCE(MAX(id), 0) + 1 AS next_role_id FROM roles) seeded
   WHERE NOT EXISTS (SELECT 1 FROM roles WHERE code = ''SCOUTER'')',
  'INSERT INTO roles (role_id, code, name)
   SELECT ''3d2f7d6c-2f4d-4b2b-93d5-4c9c5c8b1001'', ''SCOUTER'', ''Scouter''
   FROM DUAL
   WHERE NOT EXISTS (SELECT 1 FROM roles WHERE code = ''SCOUTER'')'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'roles'
      AND COLUMN_NAME = 'id'
  ) = 1,
  'INSERT INTO roles (id, role_id, code, name)
   SELECT next_role_id, ''3d2f7d6c-2f4d-4b2b-93d5-4c9c5c8b1002'', ''COORD_SECCION'', ''Coordinador de seccion''
   FROM (SELECT COALESCE(MAX(id), 0) + 1 AS next_role_id FROM roles) seeded
   WHERE NOT EXISTS (SELECT 1 FROM roles WHERE code = ''COORD_SECCION'')',
  'INSERT INTO roles (role_id, code, name)
   SELECT ''3d2f7d6c-2f4d-4b2b-93d5-4c9c5c8b1002'', ''COORD_SECCION'', ''Coordinador de seccion''
   FROM DUAL
   WHERE NOT EXISTS (SELECT 1 FROM roles WHERE code = ''COORD_SECCION'')'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'roles'
      AND COLUMN_NAME = 'id'
  ) = 1,
  'INSERT INTO roles (id, role_id, code, name)
   SELECT next_role_id, ''3d2f7d6c-2f4d-4b2b-93d5-4c9c5c8b1003'', ''COORD_GRUPO'', ''Coordinador de grupo''
   FROM (SELECT COALESCE(MAX(id), 0) + 1 AS next_role_id FROM roles) seeded
   WHERE NOT EXISTS (SELECT 1 FROM roles WHERE code = ''COORD_GRUPO'')',
  'INSERT INTO roles (role_id, code, name)
   SELECT ''3d2f7d6c-2f4d-4b2b-93d5-4c9c5c8b1003'', ''COORD_GRUPO'', ''Coordinador de grupo''
   FROM DUAL
   WHERE NOT EXISTS (SELECT 1 FROM roles WHERE code = ''COORD_GRUPO'')'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'roles'
      AND COLUMN_NAME = 'id'
  ) = 1,
  'INSERT INTO roles (id, role_id, code, name)
   SELECT next_role_id, ''3d2f7d6c-2f4d-4b2b-93d5-4c9c5c8b1004'', ''MERCH'', ''Merch''
   FROM (SELECT COALESCE(MAX(id), 0) + 1 AS next_role_id FROM roles) seeded
   WHERE NOT EXISTS (SELECT 1 FROM roles WHERE code = ''MERCH'')',
  'INSERT INTO roles (role_id, code, name)
   SELECT ''3d2f7d6c-2f4d-4b2b-93d5-4c9c5c8b1004'', ''MERCH'', ''Merch''
   FROM DUAL
   WHERE NOT EXISTS (SELECT 1 FROM roles WHERE code = ''MERCH'')'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'roles'
      AND COLUMN_NAME = 'id'
  ) = 1,
  'INSERT INTO roles (id, role_id, code, name)
   SELECT next_role_id, ''3d2f7d6c-2f4d-4b2b-93d5-4c9c5c8b1005'', ''ADMIN'', ''Admin''
   FROM (SELECT COALESCE(MAX(id), 0) + 1 AS next_role_id FROM roles) seeded
   WHERE NOT EXISTS (SELECT 1 FROM roles WHERE code = ''ADMIN'')',
  'INSERT INTO roles (role_id, code, name)
   SELECT ''3d2f7d6c-2f4d-4b2b-93d5-4c9c5c8b1005'', ''ADMIN'', ''Admin''
   FROM DUAL
   WHERE NOT EXISTS (SELECT 1 FROM roles WHERE code = ''ADMIN'')'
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
  ELSE name
END
WHERE code IN ('SCOUTER', 'COORD_SECCION', 'COORD_GRUPO', 'MERCH', 'ADMIN');

INSERT INTO policy_documents (policy_id, policy_type, version_code, title, is_active)
VALUES
  ('9c7a9a70-b4a1-4f7b-9c35-5619a6d11001', 'TERMS', 'TERMS_V1_2026_03', 'Terminos de uso v1', TRUE),
  ('9c7a9a70-b4a1-4f7b-9c35-5619a6d11002', 'PRIVACY', 'PRIVACY_V1_2026_03', 'Politica de privacidad v1', TRUE),
  ('9c7a9a70-b4a1-4f7b-9c35-5619a6d11003', 'DATA_PROTECTION', 'DATA_PROTECTION_V1_2026_03', 'Proteccion de datos v1', TRUE)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  is_active = VALUES(is_active);

UPDATE policy_documents
SET is_active = CASE WHEN version_code = 'TERMS_V1_2026_03' THEN TRUE ELSE FALSE END
WHERE policy_type = 'TERMS';

UPDATE policy_documents
SET is_active = CASE WHEN version_code = 'PRIVACY_V1_2026_03' THEN TRUE ELSE FALSE END
WHERE policy_type = 'PRIVACY';

UPDATE policy_documents
SET is_active = CASE WHEN version_code = 'DATA_PROTECTION_V1_2026_03' THEN TRUE ELSE FALSE END
WHERE policy_type = 'DATA_PROTECTION';

-- migrate:down

DELETE FROM policy_documents
WHERE (policy_type = 'TERMS' AND version_code = 'TERMS_V1_2026_03')
   OR (policy_type = 'PRIVACY' AND version_code = 'PRIVACY_V1_2026_03')
   OR (policy_type = 'DATA_PROTECTION' AND version_code = 'DATA_PROTECTION_V1_2026_03');

DELETE FROM roles
WHERE code IN ('SCOUTER', 'COORD_SECCION', 'COORD_GRUPO', 'MERCH', 'ADMIN');
