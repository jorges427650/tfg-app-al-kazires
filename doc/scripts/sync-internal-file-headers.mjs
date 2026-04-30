#!/usr/bin/env node
/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: doc/scripts/sync-internal-file-headers.mjs
 * Modulo principal: doc/scripts
 * Rol del fichero: Archivo de soporte del dominio documentacion del proyecto. Participa en la implementacion actual de sync internal file headers.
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
const repoRoot = path.resolve(__dirname, "..", "..");
const packageJsonPath = path.join(repoRoot, "apps", "web", "package.json");
const projectStatePath = path.join(repoRoot, "doc", "project_state.yaml");

const packageJson = JSON.parse(stripAnyManagedHeader(readTextFile(packageJsonPath)));
const projectState = JSON.parse(stripAnyManagedHeader(readTextFile(projectStatePath)));

const DOC_VERSION = `prebeta ${packageJson.version}`;
const DOC_OWNER = "Jorge Pintado Vega";
const DOC_LAST_MODIFIED = "2026-04-13";

const commentableExtensions = new Set([
  ".js",
  ".jsx",
  ".mjs",
  ".css",
  ".md",
  ".sql",
  ".html",
  ".yaml",
  ".example"
]);

const standaloneCommentableFiles = new Set([".gitignore"]);
const ignoredDirectories = new Set(["node_modules", ".git", "dist", "build"]);
const ignoredBinaryExtensions = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".svg",
  ".ico",
  ".woff",
  ".woff2"
]);

const explicitTargets = [
  "README.md",
  "security_best_practices_report.md",
  ".gitignore",
  path.join("apps", "web", "server.js"),
  path.join("apps", "web", "index.html"),
  path.join("apps", "web", ".env.example"),
  path.join("apps", "web", "vite.config.js"),
  path.join("apps", "web", "db"),
  path.join("apps", "web", "domain"),
  path.join("apps", "web", "public"),
  path.join("apps", "web", "scripts"),
  path.join("apps", "web", "server"),
  path.join("apps", "web", "src"),
  path.join("doc"),
  path.join("doc", "generated")
];

const managedHeaderTokens = {
  block: { start: "AKZ-DOC:BEGIN", end: "AKZ-DOC:END" },
  hash: { start: "AKZ-DOC:BEGIN", end: "AKZ-DOC:END" },
  html: { start: "AKZ-DOC:BEGIN", end: "AKZ-DOC:END" }
};

function readTextFile(filePath) {
  return fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
}

function stripAnyManagedHeader(content) {
  return content
    .replace(/^# AKZ-DOC:BEGIN[\s\S]*?^# AKZ-DOC:END\r?\n?/m, "")
    .replace(/^<!-- AKZ-DOC:BEGIN[\s\S]*?AKZ-DOC:END -->\r?\n?/m, "")
    .replace(/^\/\* AKZ-DOC:BEGIN[\s\S]*?\* AKZ-DOC:END \*\/\r?\n?/m, "")
    .replace(/^\uFEFF/, "");
}

function resolveProjectProgress(state) {
  const phases = Array.isArray(state?.phases) ? state.phases : [];
  const checks = phases.flatMap((phase) => [...(phase.tasks ?? []), ...(phase.gate_checks ?? [])]);
  const total = checks.length || 1;
  const completed = checks.filter((item) => Boolean(item.done)).length;
  const percent = Math.round((completed / total) * 100);
  return `${percent}% del roadmap operativo actual`;
}

function collectFiles(entryPath, collector) {
  if (!fs.existsSync(entryPath)) {
    return;
  }

  const stat = fs.statSync(entryPath);

  if (stat.isFile()) {
    collector.push(entryPath);
    return;
  }

  for (const entry of fs.readdirSync(entryPath, { withFileTypes: true })) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) {
      continue;
    }

    collectFiles(path.join(entryPath, entry.name), collector);
  }
}

function isCommentableFile(filePath) {
  const fileName = path.basename(filePath);
  const extension = path.extname(filePath).toLowerCase();

  if (standaloneCommentableFiles.has(fileName)) {
    return true;
  }

  if (ignoredBinaryExtensions.has(extension)) {
    return false;
  }

  if (fileName.endsWith(".json")) {
    return false;
  }

  return commentableExtensions.has(extension);
}

function resolveCommentStyle(filePath) {
  const fileName = path.basename(filePath);
  const extension = path.extname(filePath).toLowerCase();

  if (fileName === ".gitignore" || extension === ".yaml" || extension === ".example") {
    return "hash";
  }

  if (extension === ".md" || extension === ".html") {
    return "html";
  }

  return "block";
}

function humanizeSegment(value) {
  return String(value ?? "")
    .replace(/\.[^.]+$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replaceAll("-", " ")
    .replaceAll("_", " ")
    .trim()
    .replace(/\s+/g, " ");
}

function buildDescription(relativePath) {
  const normalized = relativePath.replaceAll("\\", "/");
  const fileName = path.basename(normalized);
  const baseName = humanizeSegment(fileName);

  const rules = [
    [/^apps\/web\/server\/app\.js$/, "Composition root de Express: construye la app HTTP, aplica middlewares globales, publica media gestionada y monta las rutas de dominio, salud, SPA y errores."],
    [/^apps\/web\/server\.js$/, "Entrypoint real del proceso Node en Hostinger y local. Orquesta bootstrap, validacion de runtime, arranque HTTP y fallback minimo si el servidor no puede iniciar."],
    [/^apps\/web\/server\/config\/env\.js$/, "Validador y normalizador central de variables de entorno. Convierte process.env en contratos tipados reutilizables por backend, MySQL, correo, sesiones y media."],
    [/^apps\/web\/server\/db\/pool\.js$/, "Constructor lazy del pool MySQL y de las opciones de conexion, incluyendo TLS para conexiones TCP de produccion y helpers de ciclo de vida de la base de datos."],
    [/^apps\/web\/src\/app\/router\.jsx$/, "Mapa de rutas de la SPA y punto principal de control de acceso por sesion, rol y modo administrativo."],
    [/^apps\/web\/src\/auth\/context\/AuthContext\.jsx$/, "Contexto React principal de autenticacion. Hidrata la sesion actual y expone acciones de login, alta, reset, perfil propio y cierre de sesion."],
    [/^apps\/web\/src\/shared\/api\/fetchJson\.js$/, "Adaptador HTTP comun del frontend. Normaliza peticiones fetch con cookies same-origin, cabeceras de seguridad, parseo de payload y errores de dominio."],
    [/^apps\/web\/server\/auth\/session\/repository\.js$/, "Repositorio principal del subdominio de sesion. Agrupa lectura/escritura de sesiones, login, perfil propio, administracion de usuarios y tokens de activacion o recuperacion."],
    [/^apps\/web\/server\/auth\/signup\/emailVerificationRepository\.js$/, "Repositorio del alta publica por PIN. Emite codigos temporales, persiste el contexto de registro, valida intentos y crea la cuenta final con sesion activa."],
    [/^apps\/web\/server\/events\/eventRepository\.js$/, "Repositorio de persistencia y consulta del dominio eventos. Resuelve lecturas, filtros, mutaciones, soporte multimedia y detalles reutilizados por paneles y vistas publicas."],
    [/^apps\/web\/server\/merch\/merchRepository\.js$/, "Repositorio de persistencia y lectura del dominio merch. Gestiona catalogo, imagenes, stock, wishlist y publicacion de articulos para front publico y backoffice."],
    [/^doc\/internal\/00_mapa_general_codigo\.md$/, "Mapa maestro de arquitectura y punto de entrada recomendado para entender la estructura actual del proyecto desde negocio, frontend, backend y runtime."],
    [/^doc\/internal\/01_frontend_modulos_y_ficheros\.md$/, "Documento de lectura rapida de la capa frontend, organizado por dominios y responsabilidades de cada fichero relevante."],
    [/^doc\/internal\/02_backend_modulos_y_ficheros\.md$/, "Documento de lectura rapida de la capa backend, sus subdominios y los ficheros clave de configuracion, seguridad, auth, eventos y tienda."],
    [/^doc\/scripts\/generate-docs\.mjs$/, "Generador oficial de documentacion operativa derivada del tracker del proyecto. Produce salidas legibles Markdown y HTML desde el estado maestro."],
    [/^apps\/web\/vite\.config\.js$/, "Configuracion de Vite, PWA, proxy local y estrategia de chunking del cliente React."],
    [/^apps\/web\/index\.html$/, "Shell HTML base del cliente Vite. Declara metadatos, punto de montaje de React y assets criticos del frontend compilado."],
    [/^README\.md$/, "Documento raiz de entrada para operadores y desarrolladores. Resume el producto, el estado actual, el despliegue en Hostinger y los comandos de trabajo mas frecuentes."]
  ];

  for (const [pattern, description] of rules) {
    if (pattern.test(normalized)) {
      return description;
    }
  }

  const normalizedLower = normalized.toLowerCase();

  if (normalizedLower.includes("/pages/") && normalized.endsWith(".jsx")) {
    return `Pantalla React del dominio ${resolveDomainLabel(normalized)}. Presenta la ruta o vista operativa asociada a ${baseName.toLowerCase()}.`;
  }

  if (normalizedLower.includes("/components/") && normalized.endsWith(".jsx")) {
    return `Componente React reutilizable del dominio ${resolveDomainLabel(normalized)}. Encapsula la UI y la interaccion principal asociada a ${baseName.toLowerCase()}.`;
  }

  if (normalizedLower.includes("/hooks/") && normalized.endsWith(".js")) {
    return `Hook especializado del dominio ${resolveDomainLabel(normalized)}. Encapsula estado, queries o mutaciones relacionadas con ${baseName.toLowerCase()}.`;
  }

  if (normalizedLower.endsWith("routes.js")) {
    return `Router Express del dominio ${resolveDomainLabel(normalized)}. Declara endpoints HTTP, validacion de entrada, permisos y respuestas normalizadas.`;
  }

  if (normalizedLower.endsWith("repository.js")) {
    return `Repositorio de persistencia y reglas de aplicacion del dominio ${resolveDomainLabel(normalized)}. Orquesta consultas, transacciones y normalizacion de datos.`;
  }

  if (normalizedLower.endsWith("schema.js")) {
    return `Contrato de validacion del dominio ${resolveDomainLabel(normalized)}. Define entradas aceptadas, restricciones, mensajes de error y normalizacion previa.`;
  }

  if (normalizedLower.endsWith(".test.js")) {
    return `Prueba automatizada del area ${resolveDomainLabel(normalized)}. Verifica contratos, utilidades o comportamiento critico del runtime actual.`;
  }

  if (normalizedLower.endsWith(".sql")) {
    return `Migracion o script SQL del proyecto. Ajusta el esquema, datos semilla o indices necesarios para sostener el estado actual de la aplicacion.`;
  }

  if (normalizedLower.endsWith(".css")) {
    return `Hoja de estilos del dominio ${resolveDomainLabel(normalized)}. Define la capa visual, layout y tokens aplicables a ${baseName.toLowerCase()}.`;
  }

  if (normalizedLower.endsWith(".md")) {
    return `Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con ${baseName.toLowerCase()}.`;
  }

  if (normalizedLower.endsWith(".html")) {
    return `Documento HTML estatico o generado del proyecto. Sirve como plantilla o salida visual para ${baseName.toLowerCase()}.`;
  }

  if (normalizedLower.endsWith(".yaml") || normalizedLower.endsWith(".example")) {
    return `Archivo de configuracion o plantilla operativa del proyecto. Centraliza valores de referencia para ${baseName.toLowerCase()}.`;
  }

  return `Archivo de soporte del dominio ${resolveDomainLabel(normalized)}. Participa en la implementacion actual de ${baseName.toLowerCase()}.`;
}

function resolveModulePath(relativePath) {
  const normalized = relativePath.replaceAll("\\", "/");
  const moduleRules = [
    [/^apps\/web\/src\/auth\/admin\//, "src/auth/admin"],
    [/^apps\/web\/src\/auth\//, "src/auth"],
    [/^apps\/web\/src\/events\/admin\//, "src/events/admin"],
    [/^apps\/web\/src\/events\//, "src/events"],
    [/^apps\/web\/src\/merch\/admin\//, "src/merch/admin"],
    [/^apps\/web\/src\/merch\//, "src/merch"],
    [/^apps\/web\/src\/profile\//, "src/profile"],
    [/^apps\/web\/src\/settings\//, "src/settings"],
    [/^apps\/web\/src\/workspace\//, "src/workspace"],
    [/^apps\/web\/src\/shared\//, "src/shared"],
    [/^apps\/web\/src\/app\//, "src/app"],
    [/^apps\/web\/server\/auth\/authorization\//, "server/auth/authorization"],
    [/^apps\/web\/server\/auth\/session\//, "server/auth/session"],
    [/^apps\/web\/server\/auth\/signup\//, "server/auth/signup"],
    [/^apps\/web\/server\/auth\/shared\//, "server/auth/shared"],
    [/^apps\/web\/server\/auth\/password-reset\//, "server/auth/password-reset"],
    [/^apps\/web\/server\/auth\//, "server/auth"],
    [/^apps\/web\/server\/events\//, "server/events"],
    [/^apps\/web\/server\/merch\//, "server/merch"],
    [/^apps\/web\/server\/wallet\//, "server/wallet"],
    [/^apps\/web\/server\/security\//, "server/security"],
    [/^apps\/web\/server\/http\//, "server/http"],
    [/^apps\/web\/server\/media\//, "server/media"],
    [/^apps\/web\/server\/notifications\//, "server/notifications"],
    [/^apps\/web\/server\/db\//, "server/db"],
    [/^apps\/web\/server\/config\//, "server/config"],
    [/^apps\/web\/server\.js$/, "server/bootstrap"],
    [/^apps\/web\/domain\/access\//, "domain/access"],
    [/^apps\/web\/domain\/events\//, "domain/events"],
    [/^apps\/web\/domain\/merch\//, "domain/merch"],
    [/^apps\/web\/domain\/organization\//, "domain/organization"],
    [/^apps\/web\/db\//, "db"],
    [/^apps\/web\/scripts\//, "apps/web/scripts"],
    [/^apps\/web\/vite\.config\.js$/, "tooling/vite"],
    [/^apps\/web\/index\.html$/, "frontend/shell-html"],
    [/^apps\/web\/\.env\.example$/, "runtime/config-template"],
    [/^doc\/internal\//, "doc/internal"],
    [/^doc\/generated\//, "doc/generated"],
    [/^doc\/scripts\//, "doc/scripts"],
    [/^doc\//, "doc"]
  ];

  for (const [pattern, modulePath] of moduleRules) {
    if (pattern.test(normalized)) {
      return modulePath;
    }
  }

  return "proyecto";
}

function resolveDomainLabel(relativePath) {
  const normalized = relativePath.replaceAll("\\", "/");
  const domainRules = [
    [/\/src\/auth\//, "auth frontend"],
    [/\/src\/events\//, "events frontend"],
    [/\/src\/merch\//, "merch frontend"],
    [/\/src\/profile\//, "profile frontend"],
    [/\/src\/settings\//, "settings frontend"],
    [/\/src\/workspace\//, "workspace interno frontend"],
    [/\/src\/panels\//, "workspace interno frontend (legacy)"],
    [/\/src\/shared\//, "shared frontend"],
    [/\/src\/app\//, "shell y routing frontend"],
    [/\/server\/auth\/authorization\//, "autorizacion backend"],
    [/\/server\/auth\/session\//, "sesion backend"],
    [/\/server\/auth\/signup\//, "alta backend"],
    [/\/server\/auth\/password-reset\//, "seguridad de secretos backend"],
    [/\/server\/events\//, "eventos backend"],
    [/\/server\/merch\//, "merch backend"],
    [/\/server\/security\//, "seguridad backend"],
    [/\/server\/notifications\//, "notificaciones backend"],
    [/\/server\/db\//, "persistencia backend"],
    [/\/server\/http\//, "composicion HTTP backend"],
    [/\/domain\/access\//, "dominio compartido de acceso"],
    [/\/domain\/events\//, "dominio compartido de eventos"],
    [/\/domain\/organization\//, "dominio compartido de organizacion"],
    [/^doc\//, "documentacion del proyecto"],
    [/^apps\/web\/scripts\//, "scripts operativos"]
  ];

  for (const [pattern, label] of domainRules) {
    if (pattern.test(normalized)) {
      return label;
    }
  }

  return "proyecto";
}

function extractLocalReferences(content, relativePath) {
  const directory = path.posix.dirname(relativePath.replaceAll("\\", "/"));
  const matches = Array.from(
    content.matchAll(/import\s+[\s\S]*?\sfrom\s+["']([^"']+)["']/g)
  )
    .map((match) => match[1])
    .filter((value) => value.startsWith("."));

  const normalized = Array.from(
    new Set(
      matches.map((reference) =>
        path.posix.normalize(path.posix.join(directory, reference)).replace(/^(\.\.\/)+/, (prefix) => prefix)
      )
    )
  );

  return normalized.slice(0, 8);
}

function extractExports(content) {
  const exportMatches = new Set();

  for (const match of content.matchAll(/export\s+(?:async\s+)?function\s+([A-Za-z0-9_]+)/g)) {
    exportMatches.add(`${match[1]}()`);
  }

  for (const match of content.matchAll(/export\s+const\s+([A-Za-z0-9_]+)/g)) {
    exportMatches.add(match[1]);
  }

  for (const match of content.matchAll(/export\s+class\s+([A-Za-z0-9_]+)/g)) {
    exportMatches.add(match[1]);
  }

  for (const match of content.matchAll(/export\s*\{\s*([^}]+)\s*\}/g)) {
    for (const item of match[1].split(",")) {
      const cleaned = item.split(/\s+as\s+/i)[0].trim();

      if (cleaned) {
        exportMatches.add(cleaned);
      }
    }
  }

  return Array.from(exportMatches).slice(0, 10);
}

function extractFunctionInputs(content) {
  const signatures = [];

  for (const match of content.matchAll(/export\s+(?:async\s+)?function\s+([A-Za-z0-9_]+)\s*\(([^)]*)\)/g)) {
    const args = normalizeArguments(match[2]);
    signatures.push(`${match[1]}(${args})`);
  }

  for (const match of content.matchAll(/export\s+const\s+([A-Za-z0-9_]+)\s*=\s*(?:async\s*)?\(([^)]*)\)\s*=>/g)) {
    const args = normalizeArguments(match[2]);
    signatures.push(`${match[1]}(${args})`);
  }

  return signatures.slice(0, 8);
}

function normalizeArguments(value) {
  const compact = String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();

  return compact || "sin argumentos directos";
}

function extractRouteDefinitions(content) {
  return Array.from(
    new Set(
      Array.from(content.matchAll(/\.(get|post|put|patch|delete)\(\s*["'`]([^"'`]+)["'`]/g)).map(
        (match) => `${match[1].toUpperCase()} ${match[2]}`
      )
    )
  ).slice(0, 10);
}

function extractMarkdownSections(content) {
  return Array.from(
    new Set(
      Array.from(content.matchAll(/^#{1,4}\s+(.+)$/gm)).map((match) => match[1].trim())
    )
  ).slice(0, 10);
}

function buildHeaderLines(relativePath, content) {
  const normalizedPath = relativePath.replaceAll("\\", "/");
  const extension = path.extname(normalizedPath).toLowerCase();
  const exportsList = extractExports(content);
  const routeList = extension === ".js" ? extractRouteDefinitions(content) : [];
  const references = [normalizedPath.startsWith("doc/") ? "doc/internal/00_mapa_general_codigo.md" : "doc/internal/README.md"];
  references.push(...extractLocalReferences(content, normalizedPath));
  const modulePath = resolveModulePath(normalizedPath);

  const blocks =
    extension === ".md"
      ? extractMarkdownSections(content)
      : routeList.length
        ? routeList
        : exportsList.length
          ? exportsList
          : [];

  const referencesClean = Array.from(new Set(references.filter(Boolean))).slice(0, 10);
  const blockDescription = blocks.length ? blocks : inferBlocksFromFileType(normalizedPath);

  return [
    "------------------------------------------------------------------------------",
    `Archivo: ${normalizedPath}`,
    `Modulo principal: ${modulePath}`,
    `Rol del fichero: ${buildDescription(normalizedPath)}`,
    `Version: ${DOC_VERSION}`,
    `Responsable: ${DOC_OWNER}`,
    `Ultima modificacion: ${DOC_LAST_MODIFIED}`,
    "",
    "Referencias directas:",
    ...referencesClean.map((item) => `- ${item}`),
    "",
    "Puntos de entrada / bloques principales:",
    ...blockDescription.map((item) => `- ${item}`),
    "------------------------------------------------------------------------------"
  ];
}

function inferInputsFromFileType(relativePath, content) {
  const normalized = relativePath.toLowerCase();

  if (normalized.endsWith("routes.js")) {
    return ["Request/Response de Express", "Payload validado por schemas del dominio", "Sesion adjunta y roles activos cuando aplica"];
  }

  if (normalized.endsWith("repository.js")) {
    return ["Parametros de dominio ya normalizados", "Conexion o pool MySQL cuando la operacion lo requiere", "Contratos del subdominio correspondiente"];
  }

  if (normalized.endsWith(".jsx")) {
    return ["Props React", "Contextos, hooks y estado local de interfaz", "Eventos de usuario provenientes de formularios o navegacion"];
  }

  if (normalized.endsWith(".css")) {
    return ["Variables CSS globales", "Estructura HTML/React de las vistas que consumen estos estilos"];
  }

  if (normalized.endsWith(".md")) {
    return ["Contexto funcional o tecnico del proyecto", "Lectura humana orientada a desarrollo, operacion o producto"];
  }

  if (normalized.endsWith(".sql")) {
    return ["Esquema actual de MySQL/MariaDB", "Estado previo de tablas, indices y datos semilla"];
  }

  if (normalized.endsWith(".example") || normalized.endsWith(".yaml")) {
    return ["Variables o claves de configuracion declarativa", "Edicion manual controlada por operacion o desarrollo"];
  }

  if (content.includes("createBrowserRouter")) {
    return ["Estado de sesion actual", "Modo admin persistido", "Tabla de rutas publicas y privadas"];
  }

  return ["Entradas derivadas del dominio al que pertenece este fichero"];
}

function inferOutputsFromFileType(relativePath) {
  const normalized = relativePath.toLowerCase();

  if (normalized.endsWith(".css")) {
    return ["Clases, layouts y reglas visuales consumidas por la SPA"];
  }

  if (normalized.endsWith(".md")) {
    return ["Documento de referencia legible por desarrolladores, operadores o stakeholders"];
  }

  if (normalized.endsWith(".sql")) {
    return ["Cambios persistentes sobre el esquema o los datos de la base de datos"];
  }

  if (normalized.endsWith(".html")) {
    return ["Plantilla HTML o salida visual estatica"];
  }

  if (normalized.endsWith(".yaml") || normalized.endsWith(".example")) {
    return ["Configuracion reutilizable por scripts, runtime o despliegue"];
  }

  return ["Simbolos exportados o efectos laterales propios del modulo"];
}

function inferBlocksFromFileType(relativePath) {
  const normalized = relativePath.toLowerCase();

  if (normalized.endsWith(".md")) {
    return ["Contexto", "Desarrollo del contenido", "Notas finales"];
  }

  if (normalized.endsWith(".css")) {
    return ["Variables o tokens", "Layout principal", "Estados y responsive"];
  }

  if (normalized.endsWith("routes.js")) {
    return ["Registro de middlewares", "Definicion de endpoints", "Normalizacion de respuestas"];
  }

  if (normalized.endsWith("repository.js")) {
    return ["Helpers internos", "Operaciones de lectura", "Operaciones de escritura y transaccion"];
  }

  return ["Definiciones principales del archivo"];
}

function renderManagedHeader(lines, style) {
  const tokens = managedHeaderTokens[style];

  if (style === "hash") {
    return [
      `# ${tokens.start}`,
      ...lines.map((line) => (line ? `# ${line}` : "#")),
      `# ${tokens.end}`,
      ""
    ].join("\n");
  }

  if (style === "html") {
    return [
      `<!-- ${tokens.start}`,
      ...lines,
      `${tokens.end} -->`,
      ""
    ].join("\n");
  }

  return [
    `/* ${tokens.start}`,
    ...lines.map((line) => (line ? ` * ${line}` : " *")),
    ` * ${tokens.end} */`,
    ""
  ].join("\n");
}

function stripManagedHeader(content, style) {
  const tokens = managedHeaderTokens[style];

  if (style === "hash") {
    return content.replace(
      new RegExp(`^# ${tokens.start}[\\s\\S]*?^# ${tokens.end}\\r?\\n?`, "m"),
      ""
    );
  }

  if (style === "html") {
    return content.replace(
      new RegExp(`^<!-- ${tokens.start}[\\s\\S]*?${tokens.end} -->\\r?\\n?`, "m"),
      ""
    );
  }

  return content.replace(
    new RegExp(`^/\\* ${tokens.start}[\\s\\S]*?\\* ${tokens.end} \\*/\\r?\\n?`, "m"),
    ""
  );
}

function injectHeader(content, header, style, filePath) {
  const sanitized = stripManagedHeader(content, style).replace(/^\uFEFF/, "");

  if (filePath.endsWith("generate-docs.mjs") || filePath.endsWith("sync-internal-file-headers.mjs")) {
    // Preserve shebang on executable scripts.
    if (sanitized.startsWith("#!")) {
      const newlineIndex = sanitized.indexOf("\n");
      const shebang = sanitized.slice(0, newlineIndex + 1);
      const rest = sanitized.slice(newlineIndex + 1);
      return `${shebang}${header}${rest}`;
    }
  }

  return `${header}${sanitized}`;
}

function processFile(filePath) {
  const relativePath = path.relative(repoRoot, filePath);
  const style = resolveCommentStyle(filePath);
  const content = readTextFile(filePath);
  const headerLines = buildHeaderLines(relativePath, content);
  const managedHeader = renderManagedHeader(headerLines, style);
  const nextContent = injectHeader(content, managedHeader, style, filePath);

  if (nextContent !== content) {
    fs.writeFileSync(filePath, nextContent, "utf8");
    return true;
  }

  return false;
}

const files = [];

for (const target of explicitTargets) {
  collectFiles(path.join(repoRoot, target), files);
}

const uniqueFiles = Array.from(new Set(files))
  .filter(isCommentableFile)
  .sort((left, right) => left.localeCompare(right));

let changedCount = 0;

for (const filePath of uniqueFiles) {
  if (processFile(filePath)) {
    changedCount += 1;
  }
}

console.log(JSON.stringify({ changedCount, scannedCount: uniqueFiles.length }, null, 2));


