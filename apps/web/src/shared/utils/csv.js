/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/utils/csv.js
 * Modulo principal: src/shared
 * Rol del fichero: Archivo de soporte del dominio shared frontend. Participa en la implementacion actual de csv.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - downloadCsv()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
function escapeCsvValue(value) {
  return `"${String(value ?? "").replace(/"/g, "\"\"")}"`;
}

export function downloadCsv({
  fileNamePrefix = "export",
  headers = [],
  rows = []
}) {
  const lines = [
    headers.map((value) => escapeCsvValue(value)).join(";")
  ];

  for (const row of rows) {
    lines.push(row.map((value) => escapeCsvValue(value)).join(";"));
  }

  const blob = new Blob([`\uFEFF${lines.join("\n")}`], {
    type: "text/csv;charset=utf-8"
  });
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  const fileDate = new Date().toISOString().slice(0, 10);

  link.href = objectUrl;
  link.download = `${fileNamePrefix}-${fileDate}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => {
    window.URL.revokeObjectURL(objectUrl);
  }, 0);
}
