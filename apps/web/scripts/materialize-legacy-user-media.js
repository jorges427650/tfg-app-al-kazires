/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/scripts/materialize-legacy-user-media.js
 * Modulo principal: apps/web/scripts
 * Rol del fichero: Archivo de soporte del dominio scripts operativos. Participa en la implementacion actual de materialize legacy user media.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/auth/session/repository.js
 * - apps/web/server/db/pool.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { materializeLegacyUserMediaBatch } from "../server/auth/session/repository.js";
import { closeDbPool } from "../server/db/pool.js";

async function main() {
  const summary = await materializeLegacyUserMediaBatch();

  if (!summary.materializedUserCount) {
    console.info("[legacy-user-media] No embedded user profile media found.");
    return;
  }

  console.info(
    `[legacy-user-media] Materialized ${summary.materializedUserCount} user record(s) from ${summary.scannedUserCount} scanned.`
  );
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  })
  .finally(async () => {
    await closeDbPool().catch(() => {});
  });
