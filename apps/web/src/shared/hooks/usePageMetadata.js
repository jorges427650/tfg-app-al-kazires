/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/hooks/usePageMetadata.js
 * Modulo principal: src/shared
 * Rol del fichero: Hook especializado del dominio shared frontend. Encapsula estado, queries o mutaciones relacionadas con use page metadata.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - usePageMetadata()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect } from "react";

const DEFAULT_SITE_TITLE = "Al-Kazires App";
const DEFAULT_DESCRIPTION =
  "Al-Kazires App: eventos, asistencia, coins y merch del Grupo Scout Al-Kazires.";
const DEFAULT_LANGUAGE = "es";
const DEFAULT_LOCALE = "es_ES";
const DEFAULT_THEME_COLOR = "#d61f26";
const PAGE_ANNOUNCER_ID = "app-route-announcer";

function upsertMeta(name, content, attribute = "name") {
  if (!content) {
    return;
  }

  let element = document.head.querySelector(`meta[${attribute}="${name}"]`);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function upsertLink(rel, href, attributes = {}) {
  if (!href) {
    return;
  }

  let selector = `link[rel="${rel}"]`;

  if (attributes.hreflang) {
    selector += `[hreflang="${attributes.hreflang}"]`;
  }

  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }

  element.setAttribute("href", href);

  Object.entries(attributes).forEach(([key, value]) => {
    if (value) {
      element.setAttribute(key, value);
    }
  });
}

function buildAbsoluteUrl(pathname) {
  const normalizedPath = pathname?.startsWith("/") ? pathname : window.location.pathname;
  return new URL(normalizedPath, window.location.origin).toString();
}

function ensurePageAnnouncementRegion() {
  let region = document.getElementById(PAGE_ANNOUNCER_ID);

  if (region) {
    return region;
  }

  region = document.createElement("div");
  region.id = PAGE_ANNOUNCER_ID;
  region.className = "sr-only";
  region.setAttribute("role", "status");
  region.setAttribute("aria-live", "polite");
  region.setAttribute("aria-atomic", "true");
  document.body.appendChild(region);
  return region;
}

export function usePageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  canonicalPath,
  robots = "noindex, nofollow",
  language = DEFAULT_LANGUAGE,
  locale = DEFAULT_LOCALE,
  themeColor = DEFAULT_THEME_COLOR
}) {
  useEffect(() => {
    if (typeof document === "undefined" || typeof window === "undefined") {
      return;
    }

    const html = document.documentElement;
    const resolvedTitle = title ? `${title} | ${DEFAULT_SITE_TITLE}` : DEFAULT_SITE_TITLE;
    const canonicalUrl = buildAbsoluteUrl(canonicalPath ?? window.location.pathname);

    document.title = resolvedTitle;
    html.lang = language;
    html.dir = "ltr";

    upsertMeta("description", description);
    upsertMeta("robots", robots);
    upsertMeta("theme-color", themeColor);
    upsertMeta("og:locale", locale, "property");
    upsertMeta("og:title", resolvedTitle, "property");
    upsertMeta("og:description", description, "property");
    upsertMeta("og:url", canonicalUrl, "property");
    upsertMeta("twitter:title", resolvedTitle);
    upsertMeta("twitter:description", description);
    upsertLink("canonical", canonicalUrl);
    upsertLink("alternate", canonicalUrl, { hreflang: language });
    upsertLink("alternate", canonicalUrl, { hreflang: "x-default" });

    const announcer = ensurePageAnnouncementRegion();
    announcer.textContent = "";

    const frameId = window.requestAnimationFrame(() => {
      announcer.textContent = resolvedTitle;
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [canonicalPath, description, language, locale, robots, themeColor, title]);
}
