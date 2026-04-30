/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/db/runtimeSchemaValidation.js
 * Modulo principal: server/db
 * Rol del fichero: Archivo de soporte del dominio persistencia backend. Participa en la implementacion actual de runtime schema validation.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/auth/authorization/roleCatalog.js
 * - apps/web/server/db/pool.js
 *
 * Puntos de entrada / bloques principales:
 * - ensureRuntimeDatabaseReady()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { roleCatalog } from "../auth/authorization/roleCatalog.js";
import { getDbPool } from "./pool.js";

const REQUIRED_TABLE_COLUMNS = {
  users: [
    "user_id",
    "full_name",
    "email",
    "section_code",
    "is_active",
    "password_hash",
    "password_set_at",
    "email_verified_at",
    "birth_date",
    "profile_photo_data_url",
    "profile_banner_data_url",
    "profile_status_text",
    "operational_status_code",
    "coin_balance",
    "notifications_email_enabled",
    "notifications_event_updates_enabled",
    "notifications_merch_updates_enabled",
    "deleted_at",
    "deletion_reason",
    "last_active_at",
    "created_at",
    "updated_at"
  ],
  user_coin_ledger: [
    "entry_id",
    "user_id",
    "delta_coins",
    "reason_code",
    "event_id",
    "attendance_id",
    "merch_order_id",
    "description",
    "created_at"
  ],
  roles: ["role_id", "code", "name", "created_at"],
  user_roles: ["user_id", "role_id", "created_at"],
  user_sessions: [
    "session_id",
    "user_id",
    "session_token_hash",
    "remember_me",
    "user_agent",
    "ip_address",
    "expires_at",
    "revoked_at",
    "last_seen_at",
    "created_at"
  ],
  password_setup_tokens: [
    "token_id",
    "user_id",
    "token_hash",
    "purpose",
    "expires_at",
    "used_at",
    "revoked_at",
    "created_at"
  ],
  password_reset_tokens: [
    "token_id",
    "user_id",
    "token_hash",
    "expires_at",
    "used_at",
    "revoked_at",
    "created_at"
  ],
  email_verification_codes: [
    "verification_id",
    "email",
    "requested_full_name",
    "requested_section_code",
    "requested_birth_date",
    "requested_profile_photo_data_url",
    "legal_accepted_at",
    "code_hash",
    "attempts_count",
    "max_attempts",
    "expires_at",
    "consumed_at",
    "revoked_at",
    "verified_user_id",
    "created_at"
  ],
  policy_documents: [
    "policy_id",
    "policy_type",
    "version_code",
    "title",
    "is_active",
    "published_at",
    "created_at"
  ],
  policy_acceptances: [
    "acceptance_id",
    "user_id",
    "policy_id",
    "accepted_at",
    "source",
    "created_at"
  ],
  registration_requests: [
    "request_id",
    "requested_full_name",
    "requested_email",
    "requested_section_code",
    "request_notes",
    "legal_accepted_at",
    "status",
    "pending_email",
    "reviewed_by",
    "review_reason",
    "approved_user_id",
    "created_at",
    "reviewed_at"
  ],
  events: [
    "event_id",
    "title",
    "event_type",
    "cover_image_url",
    "short_description",
    "long_description",
    "location_text",
    "starts_at",
    "ends_at",
    "section_scope_code",
    "coin_reward",
    "is_published",
    "created_by",
    "created_at",
    "updated_at"
  ],
  event_runtime_state: ["state_id", "events_version", "last_changed_at"],
  event_attendance_pins: [
    "event_id",
    "pin_code",
    "pin_version",
    "opened_by_user_id",
    "opened_at",
    "expires_at",
    "revoked_at",
    "created_at",
    "updated_at"
  ],
  event_attendances: [
    "attendance_id",
    "event_id",
    "user_id",
    "check_in_pin_version",
    "source",
    "checked_in_at",
    "created_at"
  ],
  merch_items: [
    "item_id",
    "name",
    "short_name",
    "collection_label",
    "spotlight_label",
    "price",
    "price_coins",
    "overview",
    "story",
    "description",
    "availability_label",
    "return_policy_label",
    "material_and_care",
    "fit_and_size",
    "badges_json",
    "fit_tags_json",
    "specifications_json",
    "artwork_json",
    "color_variants_json",
    "size_options_json",
    "length_options_json",
    "inventory_json",
    "default_size",
    "default_length",
    "sort_order",
    "is_published",
    "created_by",
    "updated_by",
    "created_at",
    "updated_at"
  ],
  merch_wishlist_entries: ["user_id", "item_id", "created_at"],
  merch_runtime_state: [
    "state_id",
    "catalog_seeded_at",
    "items_version",
    "last_changed_at"
  ],
  merch_orders: [
    "order_id",
    "user_id",
    "status",
    "total_coins",
    "total_quantity",
    "notes",
    "dispute_reason",
    "dispute_opened_at",
    "received_at",
    "prepared_at",
    "delivered_at",
    "created_by",
    "updated_by",
    "created_at",
    "updated_at"
  ],
  merch_order_lines: [
    "line_id",
    "order_id",
    "item_id",
    "item_name",
    "color_id",
    "color_label",
    "swatch",
    "size",
    "photo_url",
    "unit_price_coins",
    "quantity",
    "line_total_coins",
    "sort_order",
    "created_at"
  ],
  notifications: [
    "notification_id",
    "recipient_user_id",
    "type",
    "title",
    "body",
    "target_path",
    "metadata_json",
    "dedupe_key",
    "read_at",
    "created_at"
  ],
  push_subscriptions: [
    "subscription_id",
    "user_id",
    "endpoint_hash",
    "endpoint",
    "p256dh_key",
    "auth_key",
    "user_agent",
    "created_at",
    "last_seen_at",
    "revoked_at"
  ],
  notification_runtime_state: [
    "state_id",
    "notifications_version",
    "last_changed_at"
  ],
  notification_push_config: [
    "config_key",
    "config_value",
    "created_at",
    "updated_at"
  ]
};

const REQUIRED_ROLE_CODES = roleCatalog.map((role) => role.code);
const REQUIRED_ACTIVE_POLICY_TYPES = ["TERMS", "PRIVACY", "DATA_PROTECTION"];

let runtimeDatabaseReadyPromise;

function buildSchemaValidationError({ missingTables, missingColumns, missingRoleCodes, missingPolicyTypes }) {
  const details = [];

  if (missingTables.length) {
    details.push(`Missing tables: ${missingTables.join(", ")}`);
  }

  if (missingColumns.length) {
    details.push(`Missing columns: ${missingColumns.join(", ")}`);
  }

  if (missingRoleCodes.length) {
    details.push(`Missing seeded roles: ${missingRoleCodes.join(", ")}`);
  }

  if (missingPolicyTypes.length) {
    details.push(`Missing active policy documents: ${missingPolicyTypes.join(", ")}`);
  }

  const error = new Error(
    [
      "Database schema is incomplete. Run `npm run db:migrate` before starting the app.",
      ...details
    ].join("\n")
  );
  error.code = "DB_SCHEMA_INCOMPLETE";
  error.status = 503;
  return error;
}

async function loadColumnMap(tableNames) {
  const placeholders = tableNames.map(() => "?").join(", ");
  const [rows] = await getDbPool().execute(
    `
      SELECT
        TABLE_NAME AS tableName,
        COLUMN_NAME AS columnName
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME IN (${placeholders})
    `,
    tableNames
  );

  const tableColumns = new Map(tableNames.map((tableName) => [tableName, new Set()]));

  for (const row of rows) {
    tableColumns.get(row.tableName)?.add(row.columnName);
  }

  return tableColumns;
}

async function validateCatalogData() {
  const pool = getDbPool();
  const rolePlaceholders = REQUIRED_ROLE_CODES.map(() => "?").join(", ");
  const [roleRows] = await pool.execute(
    `
      SELECT code
      FROM roles
      WHERE code IN (${rolePlaceholders})
    `,
    REQUIRED_ROLE_CODES
  );

  const foundRoleCodes = new Set(roleRows.map((row) => row.code));
  const missingRoleCodes = REQUIRED_ROLE_CODES.filter((roleCode) => !foundRoleCodes.has(roleCode));

  const policyPlaceholders = REQUIRED_ACTIVE_POLICY_TYPES.map(() => "?").join(", ");
  const [policyRows] = await pool.execute(
    `
      SELECT DISTINCT policy_type AS policyType
      FROM policy_documents
      WHERE is_active = TRUE
        AND policy_type IN (${policyPlaceholders})
    `,
    REQUIRED_ACTIVE_POLICY_TYPES
  );

  const foundPolicyTypes = new Set(policyRows.map((row) => row.policyType));
  const missingPolicyTypes = REQUIRED_ACTIVE_POLICY_TYPES.filter(
    (policyType) => !foundPolicyTypes.has(policyType)
  );

  return {
    missingRoleCodes,
    missingPolicyTypes
  };
}

async function validateRuntimeDatabaseSchema() {
  const requiredTables = Object.keys(REQUIRED_TABLE_COLUMNS);
  const tableColumns = await loadColumnMap(requiredTables);
  const missingTables = [];
  const missingColumns = [];

  for (const [tableName, requiredColumns] of Object.entries(REQUIRED_TABLE_COLUMNS)) {
    const availableColumns = tableColumns.get(tableName) ?? new Set();

    if (!availableColumns.size) {
      missingTables.push(tableName);
      continue;
    }

    for (const columnName of requiredColumns) {
      if (!availableColumns.has(columnName)) {
        missingColumns.push(`${tableName}.${columnName}`);
      }
    }
  }

  let missingRoleCodes = [];
  let missingPolicyTypes = [];

  if (!missingTables.length && !missingColumns.length) {
    const catalogValidation = await validateCatalogData();
    missingRoleCodes = catalogValidation.missingRoleCodes;
    missingPolicyTypes = catalogValidation.missingPolicyTypes;
  }

  if (
    missingTables.length ||
    missingColumns.length ||
    missingRoleCodes.length ||
    missingPolicyTypes.length
  ) {
    throw buildSchemaValidationError({
      missingTables,
      missingColumns,
      missingRoleCodes,
      missingPolicyTypes
    });
  }
}

export async function ensureRuntimeDatabaseReady() {
  if (!runtimeDatabaseReadyPromise) {
    runtimeDatabaseReadyPromise = validateRuntimeDatabaseSchema().catch((error) => {
      runtimeDatabaseReadyPromise = null;
      throw error;
    });
  }

  await runtimeDatabaseReadyPromise;
}
