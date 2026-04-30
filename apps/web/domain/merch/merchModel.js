/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/domain/merch/merchModel.js
 * Modulo principal: domain/merch
 * Rol del fichero: Archivo de soporte del dominio proyecto. Participa en la implementacion actual de merch model.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - inferMerchGarmentType()
 * - normalizeMerchCategoryLabel()
 * - normalizeMerchGarmentType()
 * - inferMerchArtwork()
 * - buildMerchGallery()
 * - normalizeMerchArtwork()
 * - normalizeMerchSpecifications()
 * - normalizeMerchColorVariants()
 * - normalizeMerchInventoryEntries()
 * - expandMerchInventoryEntriesForPersistence()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
export const MERCH_CATEGORY_OPTIONS = [
  "grupo",
  "castores",
  "manada",
  "scouts",
  "escultas",
  "rovers",
  "otros"
];

export const MERCH_GARMENT_TYPE_OPTIONS = [
  "camiseta",
  "sudadera",
  "pantalon",
  "polo",
  "panoleta",
  "chaqueta",
  "polar",
  "gorra",
  "mochila",
  "otros"
];

export const MERCH_SINGLE_LENGTH = "UNICA";
export const MERCH_ARTWORK_SILHOUETTES = ["relaxed", "wide", "straight"];
export const MERCH_DETAIL_STYLES = ["cargo", "aviator", "clean"];
export const MERCH_POCKET_SHAPES = ["flap", "angled", "box", "plain"];

const DEFAULT_GALLERY_VIEWS = [
  { suffix: "front", label: "Vista frontal", view: "front" },
  { suffix: "quarter", label: "Vista tres cuartos", view: "quarter" }
];

const defaultMerchInventorySeedByItemId = {
  "sudadera-grupo-horizonte": [
    { colorId: "granate-grupo", size: "S", quantity: 4 },
    { colorId: "granate-grupo", size: "M", quantity: 6 },
    { colorId: "granate-grupo", size: "L", quantity: 5 }
  ],
  "camiseta-manada-brujula": [
    { colorId: "arena-suave", size: "6", quantity: 5 },
    { colorId: "arena-suave", size: "8", quantity: 8 },
    { colorId: "arena-suave", size: "10", quantity: 7 }
  ],
  "pantalon-scout-campo": [
    { colorId: "verde-oliva", size: "28", quantity: 3 },
    { colorId: "verde-oliva", size: "30", quantity: 5 },
    { colorId: "verde-oliva", size: "32", quantity: 4 }
  ],
  "panoleta-grupo-insignia": [
    { colorId: "granate-dorado", size: "Unica", quantity: 24 }
  ]
};

function sanitizeToken(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeStringValue(value) {
  return String(value ?? "").trim();
}

function normalizeOptionalMediaReference(value) {
  const normalizedValue = normalizeStringValue(value);
  return normalizedValue.length ? normalizedValue : null;
}

function normalizeUniqueStringArray(values, { maxItems = 12, maxLength = 48 } = {}) {
  if (!Array.isArray(values)) {
    return [];
  }

  const normalized = [];

  for (const value of values) {
    const nextValue = normalizeStringValue(value);

    if (!nextValue || nextValue.length > maxLength || normalized.includes(nextValue)) {
      continue;
    }

    normalized.push(nextValue);

    if (normalized.length >= maxItems) {
      break;
    }
  }

  return normalized;
}

function normalizeQuantity(value) {
  const parsedValue = Number.parseInt(value, 10);

  if (!Number.isFinite(parsedValue)) {
    return 0;
  }

  return Math.max(0, Math.min(999, parsedValue));
}

function inferCategoryFromText(value) {
  const normalizedValue = String(value ?? "").trim().toLowerCase();

  if (!normalizedValue) {
    return "";
  }

  if (normalizedValue.includes("castor")) {
    return "castores";
  }

  if (normalizedValue.includes("manada")) {
    return "manada";
  }

  if (normalizedValue.includes("scout")) {
    return "scouts";
  }

  if (normalizedValue.includes("esculta")) {
    return "escultas";
  }

  if (normalizedValue.includes("rover")) {
    return "rovers";
  }

  if (normalizedValue.includes("grupo")) {
    return "grupo";
  }

  return "";
}

export function inferMerchGarmentType(value) {
  const normalizedValue = String(value ?? "").trim().toLowerCase();

  if (!normalizedValue) {
    return "";
  }

  if (normalizedValue.includes("pantal")) {
    return "pantalon";
  }

  if (normalizedValue.includes("sudadera") || normalizedValue.includes("hoodie")) {
    return "sudadera";
  }

  if (normalizedValue.includes("camiseta") || normalizedValue.includes("shirt")) {
    return "camiseta";
  }

  if (normalizedValue.includes("polo")) {
    return "polo";
  }

  if (normalizedValue.includes("panoleta")) {
    return "panoleta";
  }

  if (normalizedValue.includes("chaqueta")) {
    return "chaqueta";
  }

  if (normalizedValue.includes("polar")) {
    return "polar";
  }

  if (normalizedValue.includes("gorra")) {
    return "gorra";
  }

  if (normalizedValue.includes("mochila")) {
    return "mochila";
  }

  return "";
}

export function normalizeMerchCategoryLabel(value, fallbackValue = "grupo") {
  const normalizedValue = normalizeStringValue(value).toLowerCase();
  const normalizedFallback = normalizeStringValue(fallbackValue).toLowerCase();

  if (MERCH_CATEGORY_OPTIONS.includes(normalizedValue)) {
    return normalizedValue;
  }

  const inferredValue = inferCategoryFromText(normalizedValue);

  if (MERCH_CATEGORY_OPTIONS.includes(inferredValue)) {
    return inferredValue;
  }

  return MERCH_CATEGORY_OPTIONS.includes(normalizedFallback) ? normalizedFallback : "grupo";
}

export function normalizeMerchGarmentType(value, fallbackValue = "camiseta") {
  const normalizedValue = normalizeStringValue(value).toLowerCase();
  const normalizedFallback = normalizeStringValue(fallbackValue).toLowerCase();

  if (MERCH_GARMENT_TYPE_OPTIONS.includes(normalizedValue)) {
    return normalizedValue;
  }

  const inferredValue = inferMerchGarmentType(normalizedValue);

  if (MERCH_GARMENT_TYPE_OPTIONS.includes(inferredValue)) {
    return inferredValue;
  }

  return MERCH_GARMENT_TYPE_OPTIONS.includes(normalizedFallback) ? normalizedFallback : "camiseta";
}

export function inferMerchArtwork(garmentType) {
  const normalizedGarmentType = normalizeMerchGarmentType(garmentType);

  switch (normalizedGarmentType) {
    case "pantalon":
      return {
        silhouette: "straight",
        detailStyle: "cargo",
        pocketShape: "angled"
      };
    case "sudadera":
    case "chaqueta":
    case "polar":
      return {
        silhouette: "relaxed",
        detailStyle: "clean",
        pocketShape: "plain"
      };
    default:
      return {
        silhouette: "straight",
        detailStyle: "clean",
        pocketShape: "plain"
      };
  }
}

export function buildMerchGallery(colorId, galleryPhotos = [], fallbackGalleryPhotos = []) {
  const normalizedColorId = sanitizeToken(colorId) || "default";
  const sourcePhotos =
    Array.isArray(galleryPhotos) && galleryPhotos.length
      ? galleryPhotos
      : Array.isArray(fallbackGalleryPhotos)
        ? fallbackGalleryPhotos
        : [];

  return DEFAULT_GALLERY_VIEWS.map((photo) => ({
    photoId: `${normalizedColorId}-${photo.suffix}`,
    label: photo.label,
    view: photo.view,
    imageUrl:
      normalizeOptionalMediaReference(
        sourcePhotos.find((sourcePhoto) => sourcePhoto?.view === photo.view)?.imageUrl
      ) ?? null
  }));
}

export function normalizeMerchArtwork(artwork, fallbackArtwork = inferMerchArtwork("camiseta")) {
  const nextArtwork = typeof artwork === "object" && artwork ? artwork : fallbackArtwork;
  const silhouette = MERCH_ARTWORK_SILHOUETTES.includes(nextArtwork.silhouette)
    ? nextArtwork.silhouette
    : fallbackArtwork.silhouette;
  const detailStyle = MERCH_DETAIL_STYLES.includes(nextArtwork.detailStyle)
    ? nextArtwork.detailStyle
    : fallbackArtwork.detailStyle;
  const pocketShape = MERCH_POCKET_SHAPES.includes(nextArtwork.pocketShape)
    ? nextArtwork.pocketShape
    : fallbackArtwork.pocketShape;

  return {
    silhouette,
    detailStyle,
    pocketShape
  };
}

export function normalizeMerchSpecifications(specifications) {
  if (!Array.isArray(specifications)) {
    return [];
  }

  const normalized = [];

  for (const specification of specifications) {
    const label = normalizeStringValue(specification?.label);
    const value = normalizeStringValue(specification?.value);

    if (!label || !value) {
      continue;
    }

    normalized.push({ label, value });

    if (normalized.length >= 8) {
      break;
    }
  }

  return normalized;
}

export function normalizeMerchColorVariants(colorVariants, fallbackVariants = []) {
  const source = Array.isArray(colorVariants) && colorVariants.length ? colorVariants : fallbackVariants;
  const normalized = [];

  for (const variant of source) {
    const colorId = sanitizeToken(variant?.colorId);
    const label = normalizeStringValue(variant?.label);
    const swatch = /^#[0-9a-f]{6}$/i.test(String(variant?.swatch ?? "").trim())
      ? String(variant.swatch).trim()
      : "#7d7a6a";

    if (!colorId || !label || normalized.some((item) => item.colorId === colorId)) {
      continue;
    }

    const fallbackVariant =
      fallbackVariants.find((candidate) => sanitizeToken(candidate?.colorId) === colorId) ?? null;

    normalized.push({
      colorId,
      label,
      swatch,
      gallery: buildMerchGallery(colorId, variant?.gallery, fallbackVariant?.gallery)
    });

    if (normalized.length >= 6) {
      break;
    }
  }

  return normalized;
}

export function normalizeMerchInventoryEntries(
  inventoryEntries,
  {
    allowedColorIds = [],
    allowedSizes = []
  } = {}
) {
  if (!Array.isArray(inventoryEntries)) {
    return [];
  }

  const colorSet = new Set(allowedColorIds);
  const sizeSet = new Set(allowedSizes);
  const normalizedMap = new Map();

  for (const entry of inventoryEntries) {
    const colorId = sanitizeToken(entry?.colorId);
    const size = normalizeStringValue(entry?.size);
    const quantity = normalizeQuantity(entry?.quantity);

    if (!colorId || !size || quantity <= 0) {
      continue;
    }

    if ((colorSet.size && !colorSet.has(colorId)) || (sizeSet.size && !sizeSet.has(size))) {
      continue;
    }

    const entryKey = `${colorId}::${size}`;
    const currentEntry = normalizedMap.get(entryKey);

    normalizedMap.set(entryKey, {
      colorId,
      size,
      quantity: quantity + Number(currentEntry?.quantity ?? 0)
    });

    if (normalizedMap.size >= 320) {
      break;
    }
  }

  return [...normalizedMap.values()];
}

export function expandMerchInventoryEntriesForPersistence(
  inventoryEntries,
  defaultLength = MERCH_SINGLE_LENGTH
) {
  return normalizeMerchInventoryEntries(inventoryEntries).map((entry) => ({
    colorId: entry.colorId,
    size: entry.size,
    length: defaultLength,
    quantity: entry.quantity
  }));
}

export function buildMerchInventorySummary(inventoryEntries) {
  const entries = Array.isArray(inventoryEntries) ? inventoryEntries : [];
  const totalStock = entries.reduce((sum, entry) => sum + normalizeQuantity(entry?.quantity), 0);

  return {
    totalStock,
    inStock: totalStock > 0,
    lowStock: totalStock > 0 && totalStock <= 6
  };
}

export function getMerchInventoryQuantity(inventoryEntries, colorId, size) {
  const normalizedColorId = sanitizeToken(colorId);
  const normalizedSize = normalizeStringValue(size);

  return (Array.isArray(inventoryEntries) ? inventoryEntries : []).reduce((sum, entry) => {
    if (
      sanitizeToken(entry?.colorId) === normalizedColorId &&
      normalizeStringValue(entry?.size) === normalizedSize
    ) {
      return sum + normalizeQuantity(entry?.quantity);
    }

    return sum;
  }, 0);
}

export function getMerchInventoryQuantityForSize(inventoryEntries, colorId, size) {
  return getMerchInventoryQuantity(inventoryEntries, colorId, size);
}

export function getMerchInventoryQuantityForLength(inventoryEntries, colorId, size) {
  return getMerchInventoryQuantity(inventoryEntries, colorId, size);
}

export function getDefaultMerchInventoryEntries(itemId) {
  return normalizeMerchInventoryEntries(defaultMerchInventorySeedByItemId[itemId] ?? []);
}

export function normalizeMerchOptionArray(values, { fallbackValues = [] } = {}) {
  const normalizedValues = normalizeUniqueStringArray(values, {
    maxItems: 16,
    maxLength: 12
  });

  return normalizedValues.length
    ? normalizedValues
    : normalizeUniqueStringArray(fallbackValues, {
        maxItems: 16,
        maxLength: 12
      });
}

export function getMerchAvailableSizes(item, colorId = null) {
  if (!item) {
    return [];
  }

  return item.sizes.filter((size) => {
    if (!colorId) {
      return item.colorVariants.some(
        (variant) => getMerchInventoryQuantity(item.inventoryEntries, variant.colorId, size) > 0
      );
    }

    return getMerchInventoryQuantity(item.inventoryEntries, colorId, size) > 0;
  });
}
