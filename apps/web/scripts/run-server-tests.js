/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/scripts/run-server-tests.js
 * Modulo principal: apps/web/scripts
 * Rol del fichero: Archivo de soporte del dominio scripts operativos. Participa en la implementacion actual de run server tests.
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
import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";

const projectRoot = process.cwd();
const serverRoot = path.join(projectRoot, "server");
const testFileSuffix = ".test.js";

function collectTestFiles(directoryPath, collector) {
  for (const entry of readdirSync(directoryPath, { withFileTypes: true })) {
    const entryPath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      collectTestFiles(entryPath, collector);
      continue;
    }

    if (entry.isFile() && entry.name.endsWith(testFileSuffix)) {
      collector.push(path.relative(projectRoot, entryPath));
    }
  }
}

if (!statSync(serverRoot).isDirectory()) {
  console.error("Server test root not found.");
  process.exit(1);
}

const testFiles = [];
collectTestFiles(serverRoot, testFiles);

if (!testFiles.length) {
  console.log("No server tests found.");
  process.exit(0);
}

const result = spawnSync(process.execPath, ["--test", ...testFiles], {
  cwd: projectRoot,
  stdio: "inherit"
});

if (typeof result.status === "number") {
  process.exit(result.status);
}

process.exit(1);
