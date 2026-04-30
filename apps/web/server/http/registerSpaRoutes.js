/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/http/registerSpaRoutes.js
 * Modulo principal: server/http
 * Rol del fichero: Router Express del dominio composicion HTTP backend. Declara endpoints HTTP, validacion de entrada, permisos y respuestas normalizadas.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/security/noStore.js
 * - apps/web/server/security/securityHeaders.js
 *
 * Puntos de entrada / bloques principales:
 * - GET /index.html
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setNoStoreHeaders } from "../security/noStore.js";
import { buildMetaContentSecurityPolicy } from "../security/securityHeaders.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, "../../dist");
const indexFile = path.join(distDir, "index.html");
const DIST_HTML_ACCEPT_VALUE = "text/html; charset=utf-8";
const NO_CACHE_DIST_FILES = new Set(["manifest.webmanifest", "registerSW.js", "sw.js"]);

function isTokenDocumentPath(requestPath) {
  return requestPath === "/activar" || requestPath === "/recuperar";
}

function isHealthPath(requestPath) {
  return requestPath === "/health" || requestPath === "/health/db" || requestPath === "/health/media";
}

function acceptsHtmlDocumentRequest(req) {
  const acceptHeader = String(req.headers.accept ?? "");
  return acceptHeader.includes("text/html") || acceptHeader.includes("application/xhtml+xml");
}

function looksLikeStaticAssetPath(requestPath) {
  return path.posix.extname(requestPath).length > 0;
}

function normalizeDistRelativePath(filePath) {
  return path.relative(distDir, filePath).split(path.sep).join("/");
}

function isImmutableBuildArtifact(relativePath) {
  const basename = path.posix.basename(relativePath);
  return /-[A-Za-z0-9_-]{8,}\.(?:css|js)$/i.test(basename);
}

function setDocumentResponseHeaders(res) {
  setNoStoreHeaders(res);
  res.type(DIST_HTML_ACCEPT_VALUE);
}

function setDistAssetHeaders(res, filePath) {
  const relativePath = normalizeDistRelativePath(filePath);
  const basename = path.posix.basename(relativePath);

  if (relativePath === "index.html") {
    setNoStoreHeaders(res);
    return;
  }

  if (NO_CACHE_DIST_FILES.has(basename)) {
    res.setHeader("Cache-Control", "no-cache");
    return;
  }

  if (isImmutableBuildArtifact(relativePath)) {
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return;
  }

  res.setHeader("Cache-Control", "public, max-age=3600");
}

function injectMetaContentSecurityPolicy(indexHtml) {
  const metaPolicy = buildMetaContentSecurityPolicy();

  if (
    !metaPolicy ||
    typeof indexHtml !== "string" ||
    indexHtml.includes('http-equiv="Content-Security-Policy"')
  ) {
    return indexHtml;
  }

  const headMatch = indexHtml.match(/<head(?:\s[^>]*)?>/i);

  if (!headMatch) {
    return indexHtml;
  }

  const metaTag = `    <meta http-equiv="Content-Security-Policy" content="${metaPolicy}" />\n`;
  return indexHtml.replace(headMatch[0], `${headMatch[0]}\n${metaTag}`);
}

export function registerSpaRoutes(app, express) {
  const servedIndexHtml = existsSync(indexFile)
    ? injectMetaContentSecurityPolicy(readFileSync(indexFile, "utf8"))
    : null;

  if (existsSync(indexFile)) {
    app.get("/index.html", (req, res, next) => {
      if (req.method !== "GET" || !servedIndexHtml) {
        next();
        return;
      }

      setDocumentResponseHeaders(res);
      res.send(servedIndexHtml);
    });

    app.use(
      express.static(distDir, {
        index: false,
        maxAge: 0,
        setHeaders: setDistAssetHeaders
      })
    );

    app.use((req, res, next) => {
      if (req.method !== "GET" || isHealthPath(req.path)) {
        next();
        return;
      }

      if (looksLikeStaticAssetPath(req.path) || !acceptsHtmlDocumentRequest(req)) {
        next();
        return;
      }

      if (isTokenDocumentPath(req.path)) {
        setNoStoreHeaders(res);
      }

      if (servedIndexHtml) {
        setDocumentResponseHeaders(res);
        res.send(servedIndexHtml);
        return;
      }

      setDocumentResponseHeaders(res);
      res.sendFile(indexFile);
    });

    return;
  }

  app.use((req, res, next) => {
    if (isHealthPath(req.path)) {
      next();
      return;
    }

    res.status(503).json({
      message: "Client build not found. Run `npm run build` or use the Vite dev server at http://localhost:5173."
    });
  });
}
