#!/usr/bin/env node
/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: doc/scripts/generate-docs.mjs
 * Modulo principal: doc/scripts
 * Rol del fichero: Generador oficial de documentacion operativa derivada del tracker del proyecto. Produce salidas legibles Markdown y HTML desde el estado maestro.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/00_mapa_general_codigo.md
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [k, v] = arg.split("=");
    return [k.replace(/^--/, ""), v ?? ""];
  })
);

const statePath = args.state
  ? path.resolve(args.state)
  : path.resolve(__dirname, "..", "project_state.yaml");
const outMd = args.outMd
  ? path.resolve(args.outMd)
  : path.resolve(__dirname, "..", "generated", "TODO_fases_proyecto.md");
const outHtml = args.outHtml
  ? path.resolve(args.outHtml)
  : path.resolve(__dirname, "..", "generated", "TODO_fases_proyecto_visual.html");

function readState(filePath) {
  const raw = fs
    .readFileSync(filePath, "utf8")
    .replace(/^\uFEFF/, "")
    .replace(/^# AKZ-DOC:BEGIN[\s\S]*?^# AKZ-DOC:END\r?\n?/m, "")
    .trim();
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(
      `No se pudo parsear ${filePath}. Usa JSON-compatible YAML (YAML valido que tambien sea JSON).`
    );
  }
}

function mark(done) {
  return done ? "x" : " ";
}

function countChecks(phases) {
  const checks = phases.flatMap((p) => [...(p.tasks || []), ...(p.gate_checks || [])]);
  const total = checks.length;
  const done = checks.filter((c) => Boolean(c.done)).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return { total, done, percent };
}

function stateStats(phases) {
  const stats = { PENDIENTE: 0, EN_CURSO: 0, BLOQUEADO: 0, COMPLETADO: 0 };
  phases.forEach((p) => {
    const key = (p.status || "PENDIENTE").toUpperCase();
    if (Object.prototype.hasOwnProperty.call(stats, key)) stats[key] += 1;
  });
  return stats;
}

function phaseProgress(phase) {
  const checks = [...(phase.tasks || []), ...(phase.gate_checks || [])];
  if (checks.length === 0) return 0;
  const done = checks.filter((c) => c.done).length;
  return Math.round((done / checks.length) * 100);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function generateMarkdown(state) {
  const { phases } = state;
  const checks = countChecks(phases);
  const progressNote = state.status_note ? ` (${state.status_note})` : "";
  const lines = [];

  lines.push("# ToDo de Ejecucion del Proyecto (Desde Cero)");
  lines.push("");
  lines.push("<!-- AUTO-GENERADO: editar doc/project_state.yaml y ejecutar doc/scripts/generate-docs.mjs -->");
  lines.push("");
  lines.push(`**Proyecto:** ${state.project.name}`);
  lines.push(`**Fecha de inicio:** ${state.project.start_date}`);
  lines.push(`**Estado global:** ${checks.percent}%${progressNote}`);
  lines.push(`**Documento de referencia:** \`${state.reference_doc}\``);
  lines.push("");
  lines.push(`**Vista visual recomendada:** \`${path.relative(path.dirname(outMd), outHtml).replaceAll("\\", "/")}\``);
  lines.push("");
  lines.push("## Coordinacion");
  lines.push(`- Canal oficial: ${state.coordination.channel}`);
  lines.push(`- Cadencia: ${state.coordination.cadence}`);
  lines.push("");
  lines.push("## Tablero de fases");
  lines.push("| Fase | Estado | Fecha inicio | Fecha fin | Responsable | Gate |");
  lines.push("| --- | --- | --- | --- | --- | --- |");
  phases.forEach((p) => {
    lines.push(`| ${p.id}. ${p.name} | ${p.status} | ${p.start || "-"} | ${p.end || "-"} | ${p.owner || "-"} | ${p.gate || "-"} |`);
  });

  phases.forEach((p) => {
    lines.push("");
    lines.push(`## Fase ${p.id}. ${p.name}`);
    lines.push("### Tareas");
    (p.tasks || []).forEach((t) => lines.push(`- [${mark(t.done)}] ${t.text}`));

    lines.push("");
    lines.push("### Gate de salida");
    (p.gate_checks || []).forEach((g) => lines.push(`- [${mark(g.done)}] ${g.text}`));

    lines.push("");
    lines.push("### Evidencias");
    if ((p.evidence || []).length === 0) lines.push("- (sin evidencias todavia)");
    else p.evidence.forEach((e) => lines.push(`- ${e}`));

    lines.push("");
    lines.push("### Notas");
    if ((p.notes || []).length === 0) lines.push("- (sin notas)");
    else p.notes.forEach((n) => lines.push(`- ${n}`));
  });

  lines.push("");
  lines.push("## Revision diaria (cada conversacion)");
  (state.daily_review || []).forEach((i) => lines.push(`- [${mark(i.done)}] ${i.text}`));

  lines.push("");
  lines.push("## Proximas acciones");
  (state.next_actions || []).forEach((i, idx) => lines.push(`- [${mark(i.done)}] ${idx + 1}) ${i.text}`));

  lines.push("");
  lines.push(`_Generado el ${new Date().toISOString()}._`);

  return lines.join("\n") + "\n";
}

function generateHtml(state) {
  const { phases } = state;
  const checks = countChecks(phases);
  const stats = stateStats(phases);

  const phaseHtml = phases
    .map((p) => {
      const badgeClass = (p.status || "PENDIENTE").toLowerCase();
      const pProgress = phaseProgress(p);

      const tasks = (p.tasks || [])
        .map((t) => `<li class="item ${t.done ? "done" : "todo"}"><span>${t.done ? "✓" : "○"}</span>${escapeHtml(t.text)}</li>`)
        .join("");

      const gates = (p.gate_checks || [])
        .map((g) => `<li class="item ${g.done ? "done" : "todo"}"><span>${g.done ? "✓" : "○"}</span>${escapeHtml(g.text)}</li>`)
        .join("");

      const evidence = (p.evidence || []).length
        ? `<ul>${p.evidence.map((e) => `<li>${escapeHtml(e)}</li>`).join("")}</ul>`
        : "<p class=\"muted\">Sin evidencias todavia.</p>";

      const notes = (p.notes || []).length
        ? `<ul>${p.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join("")}</ul>`
        : "<p class=\"muted\">Sin notas.</p>";

      return `
      <article class="phase-card">
        <header>
          <h3>Fase ${p.id}. ${escapeHtml(p.name)}</h3>
          <span class="badge ${badgeClass}">${escapeHtml(p.status || "PENDIENTE")}</span>
        </header>
        <div class="meta">
          <span><strong>Inicio:</strong> ${escapeHtml(p.start || "-")}</span>
          <span><strong>Fin:</strong> ${escapeHtml(p.end || "-")}</span>
          <span><strong>Responsable:</strong> ${escapeHtml(p.owner || "-")}</span>
          <span><strong>Gate:</strong> ${escapeHtml(p.gate || "-")}</span>
        </div>
        <div class="phase-progress-wrap"><div class="phase-progress" style="width:${pProgress}%"></div></div>
        <p class="phase-progress-label">${pProgress}% checks completados</p>
        <div class="grid">
          <section>
            <h4>Tareas</h4>
            <ul>${tasks}</ul>
          </section>
          <section>
            <h4>Gate de salida</h4>
            <ul>${gates}</ul>
          </section>
        </div>
        <div class="grid">
          <section>
            <h4>Evidencias</h4>
            ${evidence}
          </section>
          <section>
            <h4>Notas</h4>
            ${notes}
          </section>
        </div>
      </article>`;
    })
    .join("\n");

  const reviewHtml = (state.daily_review || [])
    .map((i) => `<li class="item ${i.done ? "done" : "todo"}"><span>${i.done ? "✓" : "○"}</span>${escapeHtml(i.text)}</li>`)
    .join("");

  const nextHtml = (state.next_actions || [])
    .map((i, idx) => `<li class="item ${i.done ? "done" : "todo"}"><span>${i.done ? "✓" : "○"}</span>${idx + 1}) ${escapeHtml(i.text)}</li>`)
    .join("");

  const note = state.status_note ? ` (${escapeHtml(state.status_note)})` : "";

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tracker visual de fases</title>
  <style>
    :root {
      --ink:#1f2f2d; --bg:#f7f1e5; --card:#fff9ef; --line:#dbcdb5;
      --teal:#0f7f79; --green:#2f7d3d; --red:#b7432e; --gray:#7f7363;
    }
    *{box-sizing:border-box}
    body{margin:0;font-family:Segoe UI,system-ui,sans-serif;color:var(--ink);background:var(--bg)}
    .wrap{width:min(1120px,94vw);margin:24px auto 40px;display:grid;gap:16px}
    .panel{border:1px solid var(--line);border-radius:16px;background:var(--card);padding:16px}
    h1,h2,h3,h4{margin:0 0 8px}
    .chips{display:flex;gap:8px;flex-wrap:wrap}
    .chip{padding:6px 10px;border:1px solid var(--line);border-radius:999px;background:#fff;font-size:.82rem;font-weight:700}
    .kpis{display:grid;gap:10px;grid-template-columns:repeat(5,minmax(120px,1fr))}
    .kpi{border:1px solid var(--line);border-radius:12px;background:#fff;padding:10px}
    .kpi small{display:block;color:#64736f;font-size:.74rem;text-transform:uppercase;font-weight:700}
    .kpi strong{font-size:1.2rem}
    .bar-wrap{border:1px solid #dbc9aa;border-radius:999px;height:14px;background:#efe3cc;overflow:hidden;margin-top:8px}
    .bar{height:100%;background:linear-gradient(90deg,var(--teal),var(--green));width:${checks.percent}%}
    .muted{color:#60706d;font-size:.9rem}
    .phase-card{border:1px solid var(--line);border-radius:12px;background:#fff;padding:12px;margin-bottom:10px}
    .phase-card header{display:flex;justify-content:space-between;gap:8px;align-items:center}
    .badge{padding:4px 8px;border-radius:999px;font-size:.72rem;font-weight:800}
    .pendiente{background:#f3ecdf;color:var(--gray)} .en_curso{background:#e3f2f1;color:var(--teal)}
    .bloqueado{background:#fdebe6;color:var(--red)} .completado{background:#e8f4e8;color:var(--green)}
    .meta{display:grid;grid-template-columns:repeat(2,minmax(120px,1fr));gap:6px;font-size:.88rem;color:#4f605e;margin:8px 0}
    .phase-progress-wrap{height:8px;background:#eee2c9;border-radius:999px;overflow:hidden}
    .phase-progress{height:100%;background:linear-gradient(90deg,var(--teal),var(--green))}
    .phase-progress-label{font-size:.8rem;color:#556866;margin:6px 0 0}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
    ul{margin:0;padding-left:16px}
    .item{list-style:none;display:grid;grid-template-columns:20px 1fr;gap:6px;margin-bottom:6px;padding-left:0}
    .item.done{color:#245f2f}.item.todo{color:#516563}
    .foot{font-size:.78rem;color:#5f706d;text-align:right;margin-top:10px}
    @media (max-width:900px){.kpis{grid-template-columns:repeat(2,minmax(120px,1fr))}.grid,.meta{grid-template-columns:1fr}}
  </style>
</head>
<body>
  <main class="wrap">
    <section class="panel">
      <h1>Tracker visual de fases</h1>
      <p class="muted">AUTO-GENERADO desde <code>doc/project_state.yaml</code>.</p>
      <div class="chips">
        <span class="chip">Proyecto: ${escapeHtml(state.project.name)}</span>
        <span class="chip">Inicio: ${escapeHtml(state.project.start_date)}</span>
        <span class="chip">Canal: ${escapeHtml(state.coordination.channel)}</span>
        <span class="chip">Cadencia: ${escapeHtml(state.coordination.cadence)}</span>
      </div>
    </section>

    <section class="panel">
      <h2>Resumen</h2>
      <div class="kpis">
        <article class="kpi"><small>Progreso</small><strong>${checks.percent}%</strong></article>
        <article class="kpi"><small>Pendiente</small><strong>${stats.PENDIENTE}</strong></article>
        <article class="kpi"><small>En curso</small><strong>${stats.EN_CURSO}</strong></article>
        <article class="kpi"><small>Bloqueado</small><strong>${stats.BLOQUEADO}</strong></article>
        <article class="kpi"><small>Completado</small><strong>${stats.COMPLETADO}</strong></article>
      </div>
      <div class="bar-wrap"><div class="bar"></div></div>
      <p class="muted">${checks.done} de ${checks.total} checks completados${note}.</p>
    </section>

    <section class="panel">
      <h2>Fases</h2>
      ${phaseHtml}
    </section>

    <section class="panel">
      <h2>Revision diaria</h2>
      <ul>${reviewHtml}</ul>
      <h2 style="margin-top:14px">Proximas acciones</h2>
      <ul>${nextHtml}</ul>
      <p class="foot">Generado el ${new Date().toISOString()}</p>
    </section>
  </main>
</body>
</html>`;
}

function main() {
  const state = readState(statePath);
  const md = generateMarkdown(state);
  const html = generateHtml(state);
  fs.mkdirSync(path.dirname(outMd), { recursive: true });
  fs.mkdirSync(path.dirname(outHtml), { recursive: true });
  fs.writeFileSync(outMd, md, "utf8");
  fs.writeFileSync(outHtml, html, "utf8");
  console.log(`OK: ${outMd}`);
  console.log(`OK: ${outHtml}`);
}

main();
