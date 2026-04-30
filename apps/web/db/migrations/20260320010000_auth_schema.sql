/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260320010000_auth_schema.sql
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

CREATE TABLE IF NOT EXISTS users (
  user_id CHAR(36) NOT NULL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  section_code VARCHAR(32) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  password_hash VARCHAR(255) NULL,
  password_set_at DATETIME NULL,
  email_verified_at DATETIME NULL,
  birth_date DATE NULL,
  profile_photo_data_url MEDIUMTEXT NULL,
  profile_banner_data_url MEDIUMTEXT NULL,
  profile_status_text VARCHAR(160) NULL,
  operational_status_code VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  notifications_email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  notifications_event_updates_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  notifications_merch_updates_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at DATETIME NULL,
  deletion_reason TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS roles (
  role_id CHAR(36) NOT NULL PRIMARY KEY,
  code VARCHAR(32) NOT NULL,
  name VARCHAR(120) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_roles_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_roles (
  user_id CHAR(36) NOT NULL,
  role_id CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, role_id),
  KEY idx_user_roles_role_id (role_id),
  CONSTRAINT fk_user_roles_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_user_roles_role
    FOREIGN KEY (role_id) REFERENCES roles (role_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_sessions (
  session_id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  session_token_hash VARCHAR(128) NOT NULL,
  remember_me BOOLEAN NOT NULL DEFAULT FALSE,
  user_agent VARCHAR(255) NULL,
  ip_address VARCHAR(64) NULL,
  expires_at DATETIME NOT NULL,
  revoked_at DATETIME NULL,
  last_seen_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_sessions_token_hash (session_token_hash),
  KEY idx_user_sessions_user_id (user_id),
  KEY idx_user_sessions_expires_at (expires_at),
  CONSTRAINT fk_user_sessions_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS password_setup_tokens (
  token_id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  token_hash VARCHAR(128) NOT NULL,
  purpose ENUM('INITIAL_SETUP') NOT NULL DEFAULT 'INITIAL_SETUP',
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  revoked_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_password_setup_tokens_token_hash (token_hash),
  KEY idx_password_setup_tokens_user_id (user_id),
  KEY idx_password_setup_tokens_expires_at (expires_at),
  CONSTRAINT fk_password_setup_tokens_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  token_id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  token_hash VARCHAR(128) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  revoked_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_password_reset_tokens_token_hash (token_hash),
  KEY idx_password_reset_tokens_user_id (user_id),
  KEY idx_password_reset_tokens_expires_at (expires_at),
  CONSTRAINT fk_password_reset_tokens_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS email_verification_codes (
  verification_id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(190) NOT NULL,
  requested_full_name VARCHAR(120) NOT NULL,
  requested_section_code VARCHAR(32) NOT NULL,
  requested_birth_date DATE NULL,
  requested_profile_photo_data_url MEDIUMTEXT NULL,
  legal_accepted_at DATETIME NOT NULL,
  code_hash VARCHAR(255) NOT NULL,
  attempts_count INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 5,
  expires_at DATETIME NOT NULL,
  consumed_at DATETIME NULL,
  revoked_at DATETIME NULL,
  verified_user_id CHAR(36) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_email_verification_email (email),
  KEY idx_email_verification_expires_at (expires_at),
  CONSTRAINT fk_email_verification_verified_user
    FOREIGN KEY (verified_user_id) REFERENCES users (user_id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS policy_documents (
  policy_id CHAR(36) NOT NULL PRIMARY KEY,
  policy_type ENUM('TERMS', 'PRIVACY', 'DATA_PROTECTION') NOT NULL,
  version_code VARCHAR(64) NOT NULL,
  title VARCHAR(160) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_policy_documents_type_version (policy_type, version_code),
  KEY idx_policy_documents_active (policy_type, is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS policy_acceptances (
  acceptance_id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  policy_id CHAR(36) NOT NULL,
  accepted_at DATETIME NOT NULL,
  source ENUM('SIGNUP', 'PASSWORD_SETUP', 'ADMIN') NOT NULL DEFAULT 'SIGNUP',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_policy_acceptances_user_policy (user_id, policy_id),
  KEY idx_policy_acceptances_user_id (user_id),
  KEY idx_policy_acceptances_policy_id (policy_id),
  CONSTRAINT fk_policy_acceptances_user
    FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_policy_acceptances_policy
    FOREIGN KEY (policy_id) REFERENCES policy_documents (policy_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registration_requests (
  request_id CHAR(36) NOT NULL PRIMARY KEY,
  requested_full_name VARCHAR(120) NOT NULL,
  requested_email VARCHAR(190) NOT NULL,
  requested_section_code VARCHAR(32) NOT NULL,
  request_notes TEXT NOT NULL,
  legal_accepted_at DATETIME NOT NULL,
  status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  pending_email VARCHAR(190)
    GENERATED ALWAYS AS (CASE WHEN status = 'PENDING' THEN requested_email ELSE NULL END) STORED,
  reviewed_by CHAR(36) NULL,
  review_reason TEXT NULL,
  approved_user_id CHAR(36) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME NULL,
  UNIQUE KEY uq_registration_requests_pending_email (pending_email),
  KEY idx_registration_requests_email_status (requested_email, status),
  KEY idx_registration_requests_created_at (created_at),
  CONSTRAINT fk_registration_requests_approved_user
    FOREIGN KEY (approved_user_id) REFERENCES users (user_id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- migrate:down

DROP TABLE IF EXISTS registration_requests;
DROP TABLE IF EXISTS policy_acceptances;
DROP TABLE IF EXISTS policy_documents;
DROP TABLE IF EXISTS email_verification_codes;
DROP TABLE IF EXISTS password_reset_tokens;
DROP TABLE IF EXISTS password_setup_tokens;
DROP TABLE IF EXISTS user_sessions;
DROP TABLE IF EXISTS user_roles;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS users;
