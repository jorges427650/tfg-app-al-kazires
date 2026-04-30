/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/signup/policyAcceptanceRepository.js
 * Modulo principal: server/auth/signup
 * Rol del fichero: Repositorio de persistencia y reglas de aplicacion del dominio alta backend. Orquesta consultas, transacciones y normalizacion de datos.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/db/pool.js
 * - apps/web/server/db/runtimeSchemaValidation.js
 *
 * Puntos de entrada / bloques principales:
 * - ensurePolicyAcceptanceSchema()
 * - getActivePolicyDocuments()
 * - recordActivePolicyAcceptances()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { randomUUID } from "node:crypto";
import { getDbPool } from "../../db/pool.js";
import { ensureRuntimeDatabaseReady } from "../../db/runtimeSchemaValidation.js";

let policySchemaReadyPromise;

export async function ensurePolicyAcceptanceSchema() {
  policySchemaReadyPromise ??= ensureRuntimeDatabaseReady();
  await policySchemaReadyPromise;
}

export async function getActivePolicyDocuments(connection) {
  await ensurePolicyAcceptanceSchema();
  const executor = connection ?? getDbPool();
  const [rows] = await executor.execute(
    `
      SELECT
        policy_id AS policyId,
        policy_type AS policyType,
        version_code AS versionCode,
        title
      FROM policy_documents
      WHERE is_active = TRUE
      ORDER BY policy_type ASC
    `
  );

  return rows;
}

export async function recordActivePolicyAcceptances({
  connection,
  userId,
  acceptedAt,
  source = "SIGNUP"
}) {
  if (!connection) {
    throw new Error("recordActivePolicyAcceptances requires a database connection.");
  }

  const activePolicies = await getActivePolicyDocuments(connection);

  for (const policy of activePolicies) {
    await connection.execute(
      `
        INSERT INTO policy_acceptances (
          acceptance_id,
          user_id,
          policy_id,
          accepted_at,
          source
        ) VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          accepted_at = VALUES(accepted_at),
          source = VALUES(source)
      `,
      [randomUUID(), userId, policy.policyId, acceptedAt, source]
    );
  }

  return activePolicies;
}
