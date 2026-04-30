/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/scripts/bootstrap-admin.js
 * Modulo principal: apps/web/scripts
 * Rol del fichero: Archivo de soporte del dominio scripts operativos. Participa en la implementacion actual de bootstrap admin.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/auth/session/schema.js
 * - apps/web/server/auth/session/repository.js
 * - apps/web/server/db/runtimeSchemaValidation.js
 * - apps/web/server/auth/password-reset/passwordSecurity.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { bootstrapAdminSchema } from "../server/auth/session/schema.js";
import { bootstrapAdminUser } from "../server/auth/session/repository.js";
import { ensureRuntimeDatabaseReady } from "../server/db/runtimeSchemaValidation.js";
import { hashPassword } from "../server/auth/password-reset/passwordSecurity.js";

function readArg(flag) {
  const index = process.argv.indexOf(flag);

  if (index === -1 || index === process.argv.length - 1) {
    return undefined;
  }

  return process.argv[index + 1];
}

async function main() {
  await ensureRuntimeDatabaseReady();

  const payload = bootstrapAdminSchema.parse({
    fullName: readArg("--full-name"),
    email: readArg("--email"),
    password: readArg("--password"),
    section: readArg("--section") ?? "kraal"
  });

  const passwordHash = await hashPassword(payload.password);
  const result = await bootstrapAdminUser({
    fullName: payload.fullName,
    email: payload.email,
    section: payload.section,
    passwordHash
  });

  console.log(JSON.stringify({ ok: true, data: result }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
