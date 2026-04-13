/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/utils/merchPresentation.js
 * Modulo principal: src/merch
 * Rol del fichero: Archivo de soporte del dominio merch frontend. Participa en la implementacion actual de merch presentation.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/merch/merchModel.js
 *
 * Puntos de entrada / bloques principales:
 * - formatMerchCoins()
 * - formatMerchCategoryLabel()
 * - formatMerchGarmentTypeLabel()
 * - getMerchPrimaryVariant()
 * - getMerchPrimaryPhoto()
 * - getMerchColorCount()
 * - hasMerchMultipleColors()
 * - getMerchStockLabel()
 * - getMerchStockTone()
 * - getMerchSizeAvailabilityLabel()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { getMerchInventoryQuantity } from "../../../domain/merch/merchModel.js";

function formatWordLabel(value) {
  const normalizedValue = String(value ?? "").trim();

  if (!normalizedValue.length) {
    return "";
  }

  return normalizedValue.charAt(0).toUpperCase() + normalizedValue.slice(1);
}

export function formatMerchCoins(value) {
  const normalizedValue = Number(value ?? 0);
  return `${new Intl.NumberFormat("es-ES").format(normalizedValue)} coins`;
}

export function formatMerchCategoryLabel(value) {
  return formatWordLabel(value);
}

export function formatMerchGarmentTypeLabel(value) {
  if (String(value ?? "").trim().toLowerCase() === "panoleta") {
    return "Panoleta";
  }

  return formatWordLabel(value);
}

export function getMerchPrimaryVariant(item) {
  return item?.colorVariants?.[0] ?? null;
}

export function getMerchPrimaryPhoto(item) {
  return getMerchPrimaryVariant(item)?.gallery?.[0] ?? null;
}

export function getMerchColorCount(item) {
  return Array.isArray(item?.colorVariants) ? item.colorVariants.length : 0;
}

export function hasMerchMultipleColors(item) {
  return getMerchColorCount(item) > 1;
}

export function getMerchStockLabel(item) {
  if (!item?.inStock) {
    return "Sin stock";
  }

  if (item.lowStock) {
    return "Stock bajo";
  }

  return item.isPublished ? "Disponible" : "Borrador";
}

export function getMerchStockTone(item) {
  if (!item?.inStock) {
    return "muted";
  }

  if (item.lowStock) {
    return "warning";
  }

  return item.isPublished ? "primary" : "muted";
}

export function getMerchSizeAvailabilityLabel(item) {
  const sizeCount = Array.isArray(item?.sizes) ? item.sizes.length : 0;

  if (!sizeCount) {
    return "Sin tallas definidas";
  }

  return sizeCount === 1 ? "1 talla" : `${sizeCount} tallas`;
}

export function hasMerchSizeStock(item, size) {
  return item?.colorVariants?.some(
    (variant) => getMerchInventoryQuantity(item.inventoryEntries, variant.colorId, size) > 0
  );
}

export function matchesMerchSearch(item, rawSearchValue) {
  const searchValue = String(rawSearchValue ?? "").trim().toLowerCase();

  if (!searchValue.length) {
    return true;
  }

  const searchableText = [
    item?.name,
    item?.shortName,
    item?.categoryLabel,
    item?.garmentType,
    item?.overview,
    item?.description,
    ...(item?.specifications ?? []).map((specification) => specification.label),
    ...(item?.colorVariants ?? []).map((variant) => variant.label)
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return searchableText.includes(searchValue);
}
