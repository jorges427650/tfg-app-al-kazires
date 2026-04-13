/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/api/merch.js
 * Modulo principal: src/merch
 * Rol del fichero: Archivo de soporte del dominio merch frontend. Participa en la implementacion actual de merch.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/api/fetchJson.js
 *
 * Puntos de entrada / bloques principales:
 * - listMerchItems()
 * - getMerchItemDetail()
 * - listMerchWishlist()
 * - saveMerchWishlistItem()
 * - removeMerchWishlistItem()
 * - createMerchItem()
 * - updateMerchItem()
 * - deleteMerchItem()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { fetchJson } from "../../shared/api/fetchJson.js";

export async function listMerchItems() {
  const result = await fetchJson(
    "/api/merch/items",
    {},
    "No se pudo recuperar el catalogo de tienda."
  );
  return result.data?.items ?? [];
}

export async function getMerchItemDetail(itemId) {
  const result = await fetchJson(
    `/api/merch/items/${itemId}`,
    {},
    "No se pudo recuperar el detalle del articulo."
  );
  return result.data?.item ?? null;
}

export async function listMerchWishlist() {
  const result = await fetchJson(
    "/api/merch/wishlist",
    {},
    "No se pudo recuperar la lista de deseos."
  );
  return result.data?.items ?? [];
}

export async function saveMerchWishlistItem(itemId) {
  return fetchJson(
    `/api/merch/wishlist/${itemId}`,
    {
      method: "POST"
    },
    "No se pudo guardar el articulo en la lista de deseos."
  );
}

export async function removeMerchWishlistItem(itemId) {
  return fetchJson(
    `/api/merch/wishlist/${itemId}`,
    {
      method: "DELETE"
    },
    "No se pudo quitar el articulo de la lista de deseos."
  );
}

export async function createMerchItem(payload) {
  return fetchJson(
    "/api/merch/items",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    "No se pudo crear el articulo."
  );
}

export async function updateMerchItem(itemId, payload) {
  return fetchJson(
    `/api/merch/items/${itemId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    "No se pudo actualizar el articulo."
  );
}

export async function deleteMerchItem(itemId) {
  return fetchJson(
    `/api/merch/items/${itemId}`,
    {
      method: "DELETE"
    },
    "No se pudo eliminar el articulo."
  );
}
