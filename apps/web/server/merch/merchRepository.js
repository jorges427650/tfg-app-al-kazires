/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/merch/merchRepository.js
 * Modulo principal: server/merch
 * Rol del fichero: Repositorio de persistencia y lectura del dominio merch. Gestiona catalogo, imagenes, stock, wishlist y publicacion de articulos para front publico y backoffice.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/access/roleAccess.js
 * - apps/web/domain/merch/merchCatalog.js
 * - apps/web/domain/merch/merchModel.js
 * - apps/web/server/shared/domainError.js
 * - apps/web/server/db/pool.js
 * - apps/web/server/media/imageReference.js
 * - apps/web/server/media/mediaStorage.js
 *
 * Puntos de entrada / bloques principales:
 * - listReadableMerchItems()
 * - getReadableMerchItemById()
 * - listWishlistItems()
 * - addItemToWishlist()
 * - removeItemFromWishlist()
 * - createMerchItem()
 * - updateMerchItem()
 * - deleteMerchItem()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { MERCH_MANAGER_ROLE_CODES, hasAnyRole } from "../../domain/access/roleAccess.js";
import { getMerchItemById, merchCatalog } from "../../domain/merch/merchCatalog.js";
import {
  MERCH_SINGLE_LENGTH,
  buildMerchInventorySummary,
  expandMerchInventoryEntriesForPersistence,
  getDefaultMerchInventoryEntries,
  inferMerchArtwork,
  inferMerchGarmentType,
  normalizeMerchArtwork,
  normalizeMerchCategoryLabel,
  normalizeMerchColorVariants,
  normalizeMerchGarmentType,
  normalizeMerchInventoryEntries,
  normalizeMerchOptionArray,
  normalizeMerchSpecifications
} from "../../domain/merch/merchModel.js";
import { createDomainError } from "../shared/domainError.js";
import { getDbPool } from "../db/pool.js";
import {
  isImageDataUrl,
  isManagedImageReference,
  normalizeOptionalImageReference
} from "../media/imageReference.js";
import { deleteManagedMediaFile, resolveManagedImageReference } from "../media/mediaStorage.js";
import { resolveReadableImageReference } from "../media/readableImageReference.js";

const MERCH_RUNTIME_STATE_ID = 1;
const MERCH_MEDIA_CATEGORY = "merch/items";
const DEFAULT_AVAILABILITY_LABEL = "Canje interno del grupo";
const DEFAULT_RETURN_POLICY_LABEL = "Consulta la politica general del grupo.";

const MERCH_SELECT_COLUMNS = `
  SELECT
    m.item_id AS itemId,
    m.name,
    m.short_name AS shortName,
    m.collection_label AS collectionLabel,
    m.spotlight_label AS spotlightLabel,
    m.price,
    m.price_coins AS priceCoins,
    m.overview,
    m.story,
    m.description,
    m.availability_label AS availabilityLabel,
    m.return_policy_label AS returnPolicyLabel,
    m.material_and_care AS materialAndCare,
    m.fit_and_size AS fitAndSize,
    m.badges_json AS badgesJson,
    m.fit_tags_json AS fitTagsJson,
    m.specifications_json AS specificationsJson,
    m.artwork_json AS artworkJson,
    m.color_variants_json AS colorVariantsJson,
    m.size_options_json AS sizeOptionsJson,
    m.length_options_json AS lengthOptionsJson,
    m.inventory_json AS inventoryJson,
    m.default_size AS defaultSize,
    m.default_length AS defaultLength,
    m.sort_order AS sortOrder,
    m.is_published AS isPublished,
    m.created_by AS createdBy,
    m.updated_by AS updatedBy,
    m.created_at AS createdAt,
    m.updated_at AS updatedAt,
    COALESCE(w.wishlistCount, 0) AS wishlistCount
  FROM merch_items m
  LEFT JOIN (
    SELECT
      item_id AS itemId,
      COUNT(*) AS wishlistCount
    FROM merch_wishlist_entries
    GROUP BY item_id
  ) w
    ON w.itemId = m.item_id
`;

let defaultMerchCatalogSeedPromise;

// Management rights are shared by the public catalog, the admin UI and the
// repository itself to avoid drifting authorization rules.
function canManageMerch(session) {
  return hasAnyRole(session?.roleCodes ?? [], MERCH_MANAGER_ROLE_CODES);
}

function parseJsonColumn(value, fallbackValue) {
  if (typeof value !== "string" || !value.trim()) {
    return fallbackValue;
  }

  try {
    return JSON.parse(value);
  } catch {
    return fallbackValue;
  }
}

function stringifyJsonValue(value) {
  return JSON.stringify(value ?? null);
}

function toIsoString(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

// Public catalog reads only published items, while backoffice reads everything.
function buildReadableMerchWhereClause(session, tableAlias = "m") {
  const tablePrefix = tableAlias ? `${tableAlias}.` : "";

  if (canManageMerch(session)) {
    return {
      whereClause: "WHERE 1 = 1",
      params: []
    };
  }

  return {
    whereClause: `WHERE ${tablePrefix}is_published = TRUE`,
    params: []
  };
}

// Merch still supports legacy image references and inline uploads, so media work
// is centralized here instead of leaking into routes or UI code.
async function cleanupManagedMediaFiles(imageReferences) {
  const items = Array.isArray(imageReferences) ? imageReferences : [imageReferences];

  await Promise.all(
    items
      .filter(Boolean)
      .map(async (imageReference) => {
        try {
          await deleteManagedMediaFile(imageReference);
        } catch (error) {
          console.error("[merch-media] failed to remove managed image", {
            imageReference,
            message: error instanceof Error ? error.message : String(error)
          });
        }
      })
  );
}

function collectManagedGalleryImageReferences(colorVariants) {
  const collectedReferences = [];

  for (const variant of Array.isArray(colorVariants) ? colorVariants : []) {
    for (const photo of Array.isArray(variant.gallery) ? variant.gallery : []) {
      const imageReference = normalizeOptionalImageReference(photo?.imageUrl);

      if (
        imageReference &&
        isManagedImageReference(imageReference) &&
        !collectedReferences.includes(imageReference)
      ) {
        collectedReferences.push(imageReference);
      }
    }
  }

  return collectedReferences;
}

function buildMerchPhotoFileNameBase(variant, photo) {
  return [variant?.colorId, photo?.view ?? photo?.photoId]
    .map((value) => String(value ?? "").trim())
    .filter(Boolean)
    .join("-");
}

async function resolveMerchColorVariantImageReferences(itemId, colorVariants, createdImageReferences) {
  const nextVariants = [];

  for (const variant of Array.isArray(colorVariants) ? colorVariants : []) {
    const nextGallery = [];

    for (const photo of Array.isArray(variant.gallery) ? variant.gallery : []) {
      const normalizedImageUrl = normalizeOptionalImageReference(photo?.imageUrl);
      const fileNameBase = buildMerchPhotoFileNameBase(variant, photo);
      let nextImageUrl = null;

      if (normalizedImageUrl) {
        nextImageUrl = isImageDataUrl(normalizedImageUrl)
          ? await resolveManagedImageReference({
              value: normalizedImageUrl,
              category: `${MERCH_MEDIA_CATEGORY}/${itemId}`,
              fileNameBase
            })
          : normalizedImageUrl;

        if (isImageDataUrl(normalizedImageUrl) && nextImageUrl && !fileNameBase) {
          createdImageReferences.push(nextImageUrl);
        }
      }

      nextGallery.push({
        ...photo,
        imageUrl: nextImageUrl
      });
    }

    nextVariants.push({
      ...variant,
      gallery: nextGallery
    });
  }

  return nextVariants;
}

function resolveFallbackMerchItem(itemId, existingItem = null) {
  return existingItem ?? getMerchItemById(itemId) ?? null;
}

function resolveMerchCategoryLabel(input, fallbackItem = null) {
  return normalizeMerchCategoryLabel(
    input?.categoryLabel ?? input?.collectionLabel,
    fallbackItem?.categoryLabel ?? "grupo"
  );
}

function resolveMerchGarmentType(input, fallbackItem = null) {
  const fallbackGarmentType =
    fallbackItem?.garmentType ?? inferMerchGarmentType(fallbackItem?.name) ?? "camiseta";
  const preferredGarmentType = input?.garmentType ?? input?.fitTags?.[0] ?? "";
  const inferredGarmentType = inferMerchGarmentType(input?.name);

  return normalizeMerchGarmentType(
    preferredGarmentType || inferredGarmentType,
    inferredGarmentType || fallbackGarmentType
  );
}

function buildPersistedMerchPayload(input, existingItem = null) {
  const fallbackItem = resolveFallbackMerchItem(input.itemId, existingItem);
  const categoryLabel = resolveMerchCategoryLabel(input, fallbackItem);
  const garmentType = resolveMerchGarmentType(input, fallbackItem);
  const sizes = normalizeMerchOptionArray(input.sizes, {
    fallbackValues: fallbackItem?.sizes ?? []
  });
  const colorVariants = normalizeMerchColorVariants(
    input.colorVariants,
    fallbackItem?.colorVariants ?? []
  );
  const inventoryEntries = normalizeMerchInventoryEntries(input.inventoryEntries, {
    allowedColorIds: colorVariants.map((variant) => variant.colorId),
    allowedSizes: sizes
  });
  const artwork = normalizeMerchArtwork(
    input.artwork,
    fallbackItem?.artwork ?? inferMerchArtwork(garmentType)
  );
  const priceCoins = Number(input.priceCoins ?? input.price ?? fallbackItem?.priceCoins ?? 0);

  return {
    itemId: input.itemId,
    name: String(input.name ?? fallbackItem?.name ?? "").trim(),
    shortName: String(input.shortName ?? fallbackItem?.shortName ?? "").trim(),
    categoryLabel,
    garmentType,
    priceCoins,
    overview: String(input.overview ?? fallbackItem?.overview ?? "").trim(),
    description: String(input.description ?? fallbackItem?.description ?? "").trim(),
    materialAndCare: String(input.materialAndCare ?? fallbackItem?.materialAndCare ?? "").trim(),
    specifications: normalizeMerchSpecifications(input.specifications ?? fallbackItem?.specifications),
    sizes,
    defaultSize: sizes.includes(input.defaultSize) ? input.defaultSize : sizes[0] ?? "",
    colorVariants,
    inventoryEntries,
    artwork,
    sortOrder: Number.isInteger(input.sortOrder)
      ? input.sortOrder
      : Number(existingItem?.sortOrder ?? fallbackItem?.sortOrder ?? 0),
    isPublished: Boolean(input.isPublished),
    collectionLabel: categoryLabel,
    spotlightLabel: "",
    price: priceCoins,
    story: "",
    availabilityLabel: DEFAULT_AVAILABILITY_LABEL,
    returnPolicyLabel: DEFAULT_RETURN_POLICY_LABEL,
    fitAndSize: "",
    badges: [],
    fitTags: [garmentType],
    lengths: [MERCH_SINGLE_LENGTH],
    defaultLength: MERCH_SINGLE_LENGTH
  };
}

function mapMerchRow(row) {
  const defaultItem = getMerchItemById(row.itemId);
  const rawFitTags = parseJsonColumn(row.fitTagsJson, []);
  const fallbackGarmentType =
    defaultItem?.garmentType ?? inferMerchGarmentType(defaultItem?.name) ?? "camiseta";
  const inferredRowGarmentType = inferMerchGarmentType(row.name);
  const categoryLabel = normalizeMerchCategoryLabel(
    row.collectionLabel ?? defaultItem?.categoryLabel,
    defaultItem?.categoryLabel ?? "grupo"
  );
  const garmentType = normalizeMerchGarmentType(
    rawFitTags[0] ?? inferredRowGarmentType,
    inferredRowGarmentType ?? fallbackGarmentType
  );
  const sizes = normalizeMerchOptionArray(parseJsonColumn(row.sizeOptionsJson, defaultItem?.sizes ?? []), {
    fallbackValues: defaultItem?.sizes ?? []
  });
  const colorVariants = normalizeMerchColorVariants(
    parseJsonColumn(row.colorVariantsJson, defaultItem?.colorVariants ?? []),
    defaultItem?.colorVariants ?? []
  );
  const inventoryEntries = normalizeMerchInventoryEntries(
    parseJsonColumn(row.inventoryJson, getDefaultMerchInventoryEntries(row.itemId)),
    {
      allowedColorIds: colorVariants.map((variant) => variant.colorId),
      allowedSizes: sizes
    }
  );
  const inventorySummary = buildMerchInventorySummary(inventoryEntries);
  const artwork = normalizeMerchArtwork(
    parseJsonColumn(row.artworkJson, defaultItem?.artwork ?? inferMerchArtwork(garmentType)),
    defaultItem?.artwork ?? inferMerchArtwork(garmentType)
  );
  const priceCoins = Number(row.priceCoins ?? defaultItem?.priceCoins ?? row.price ?? 0);

  return {
    itemId: row.itemId,
    name: String(row.name ?? defaultItem?.name ?? "").trim(),
    shortName: String(row.shortName ?? defaultItem?.shortName ?? "").trim(),
    categoryLabel,
    garmentType,
    priceCoins,
    overview: String(row.overview ?? defaultItem?.overview ?? "").trim(),
    description: String(row.description ?? defaultItem?.description ?? "").trim(),
    materialAndCare: String(row.materialAndCare ?? defaultItem?.materialAndCare ?? "").trim(),
    specifications: normalizeMerchSpecifications(
      parseJsonColumn(row.specificationsJson, defaultItem?.specifications ?? [])
    ),
    sizes,
    defaultSize: sizes.includes(String(row.defaultSize ?? ""))
      ? String(row.defaultSize)
      : sizes[0] ?? "",
    colorVariants,
    inventoryEntries,
    artwork,
    totalStock: inventorySummary.totalStock,
    inStock: inventorySummary.inStock,
    lowStock: inventorySummary.lowStock,
    wishlistCount: Number(row.wishlistCount ?? 0),
    sortOrder: Number(row.sortOrder ?? 0),
    isPublished: Boolean(row.isPublished),
    createdBy: row.createdBy ?? null,
    updatedBy: row.updatedBy ?? null,
    createdAt: toIsoString(row.createdAt),
    updatedAt: toIsoString(row.updatedAt),
    collectionLabel: categoryLabel,
    spotlightLabel: "",
    price: priceCoins,
    story: "",
    availabilityLabel: DEFAULT_AVAILABILITY_LABEL,
    returnPolicyLabel: DEFAULT_RETURN_POLICY_LABEL,
    fitAndSize: "",
    badges: [],
    fitTags: [garmentType],
    lengths: [MERCH_SINGLE_LENGTH],
    defaultLength: MERCH_SINGLE_LENGTH
  };
}

async function resolveReadableMerchColorVariants(colorVariants, updatedAt) {
  const nextVariants = [];

  for (const variant of Array.isArray(colorVariants) ? colorVariants : []) {
    const gallery = [];

    for (const photo of Array.isArray(variant.gallery) ? variant.gallery : []) {
      gallery.push({
        ...photo,
        imageUrl: await resolveReadableImageReference(photo?.imageUrl, updatedAt)
      });
    }

    nextVariants.push({
      ...variant,
      gallery
    });
  }

  return nextVariants;
}

async function mapReadableMerchRow(row) {
  const item = mapMerchRow(row);

  return {
    ...item,
    colorVariants: await resolveReadableMerchColorVariants(item.colorVariants, row.updatedAt)
  };
}

async function touchMerchRuntimeState(connection) {
  await connection.execute(
    `
      INSERT INTO merch_runtime_state (
        state_id,
        items_version,
        last_changed_at
      ) VALUES (?, 1, UTC_TIMESTAMP())
      ON DUPLICATE KEY UPDATE
        items_version = items_version + 1,
        last_changed_at = UTC_TIMESTAMP()
    `,
    [MERCH_RUNTIME_STATE_ID]
  );
}

async function insertMerchItemRecord(connection, item, { createdBy = null, updatedBy = null } = {}) {
  await connection.execute(
    `
      INSERT INTO merch_items (
        item_id,
        name,
        short_name,
        collection_label,
        spotlight_label,
        price,
        price_coins,
        overview,
        story,
        description,
        availability_label,
        return_policy_label,
        material_and_care,
        fit_and_size,
        badges_json,
        fit_tags_json,
        specifications_json,
        artwork_json,
        color_variants_json,
        size_options_json,
        length_options_json,
        inventory_json,
        default_size,
        default_length,
        sort_order,
        is_published,
        created_by,
        updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      item.itemId,
      item.name,
      item.shortName,
      item.categoryLabel,
      "",
      item.priceCoins,
      item.priceCoins,
      item.overview,
      "",
      item.description,
      DEFAULT_AVAILABILITY_LABEL,
      DEFAULT_RETURN_POLICY_LABEL,
      item.materialAndCare,
      "",
      stringifyJsonValue([]),
      stringifyJsonValue([item.garmentType]),
      stringifyJsonValue(item.specifications),
      stringifyJsonValue(item.artwork),
      stringifyJsonValue(item.colorVariants),
      stringifyJsonValue(item.sizes),
      stringifyJsonValue([MERCH_SINGLE_LENGTH]),
      stringifyJsonValue(expandMerchInventoryEntriesForPersistence(item.inventoryEntries)),
      item.defaultSize,
      MERCH_SINGLE_LENGTH,
      item.sortOrder,
      item.isPublished,
      createdBy,
      updatedBy
    ]
  );
}

async function getMerchRecordById(connection, itemId) {
  const [rows] = await connection.execute(
    `
      ${MERCH_SELECT_COLUMNS}
      WHERE m.item_id = ?
      LIMIT 1
    `,
    [itemId]
  );

  return rows[0] ?? null;
}

async function ensureDefaultMerchCatalogSeeded() {
  if (!defaultMerchCatalogSeedPromise) {
    defaultMerchCatalogSeedPromise = (async () => {
      const connection = await getDbPool().getConnection();

      try {
        await connection.beginTransaction();

        const [stateRows] = await connection.execute(
          `
            SELECT
              catalog_seeded_at AS catalogSeededAt
            FROM merch_runtime_state
            WHERE state_id = ?
            LIMIT 1
            FOR UPDATE
          `,
          [MERCH_RUNTIME_STATE_ID]
        );

        if (!stateRows.length) {
          await connection.execute(
            `
              INSERT INTO merch_runtime_state (
                state_id,
                catalog_seeded_at,
                items_version,
                last_changed_at
              ) VALUES (?, NULL, 0, NULL)
            `,
            [MERCH_RUNTIME_STATE_ID]
          );
        } else if (stateRows[0].catalogSeededAt) {
          await connection.commit();
          return;
        }

        const [countRows] = await connection.execute(
          `
            SELECT COUNT(*) AS total
            FROM merch_items
          `
        );

        const totalItems = Number(countRows[0]?.total ?? 0);

        if (totalItems === 0) {
          for (const [index, catalogItem] of merchCatalog.entries()) {
            const seededItem = buildPersistedMerchPayload(
              {
                ...catalogItem,
                inventoryEntries: getDefaultMerchInventoryEntries(catalogItem.itemId),
                sortOrder: index,
                isPublished: true
              },
              catalogItem
            );

            await insertMerchItemRecord(connection, seededItem);
          }

          await touchMerchRuntimeState(connection);
        }

        await connection.execute(
          `
            UPDATE merch_runtime_state
            SET catalog_seeded_at = COALESCE(catalog_seeded_at, UTC_TIMESTAMP())
            WHERE state_id = ?
          `,
          [MERCH_RUNTIME_STATE_ID]
        );

        await connection.commit();
      } catch (error) {
        try {
          await connection.rollback();
        } catch {}

        throw error;
      } finally {
        connection.release();
      }
    })().catch((error) => {
      defaultMerchCatalogSeedPromise = null;
      throw error;
    });
  }

  await defaultMerchCatalogSeedPromise;
}

function normalizeCreateError(error) {
  if (error?.code === "ER_DUP_ENTRY") {
    throw createDomainError(
      "MERCH_ITEM_CONFLICT",
      "Ya existe un articulo con ese identificador.",
      409
    );
  }

  throw error;
}

export async function listReadableMerchItems(session) {
  await ensureDefaultMerchCatalogSeeded();

  const { whereClause, params } = buildReadableMerchWhereClause(session);
  const [rows] = await getDbPool().execute(
    `
      ${MERCH_SELECT_COLUMNS}
      ${whereClause}
      ORDER BY m.sort_order ASC, m.updated_at DESC
      LIMIT 80
    `,
    params
  );

  return Promise.all(rows.map(mapReadableMerchRow));
}

export async function getReadableMerchItemById(session, itemId) {
  await ensureDefaultMerchCatalogSeeded();

  const connection = await getDbPool().getConnection();

  try {
    const { whereClause, params } = buildReadableMerchWhereClause(session);
    const [rows] = await connection.execute(
      `
        ${MERCH_SELECT_COLUMNS}
        ${whereClause.replace("WHERE", "WHERE m.item_id = ? AND")}
        LIMIT 1
      `,
      [itemId, ...params]
    );

    const row = rows[0] ?? null;

    if (!row) {
      throw createDomainError(
        "MERCH_ITEM_NOT_FOUND",
        "No hemos encontrado el articulo solicitado.",
        404
      );
    }

    return mapReadableMerchRow(row);
  } finally {
    connection.release();
  }
}

export async function listWishlistItems(session) {
  await ensureDefaultMerchCatalogSeeded();

  const { whereClause, params } = buildReadableMerchWhereClause(session, "m");
  const [rows] = await getDbPool().execute(
    `
      ${MERCH_SELECT_COLUMNS}
      INNER JOIN merch_wishlist_entries mw
        ON mw.item_id = m.item_id
      ${whereClause.replace("WHERE", "WHERE mw.user_id = ? AND")}
      ORDER BY mw.created_at DESC
    `,
    [session?.userId ?? "", ...params]
  );

  return Promise.all(rows.map(mapReadableMerchRow));
}

export async function addItemToWishlist(session, itemId) {
  await ensureDefaultMerchCatalogSeeded();

  const connection = await getDbPool().getConnection();

  try {
    await getReadableMerchItemById(session, itemId);

    await connection.execute(
      `
        INSERT INTO merch_wishlist_entries (
          user_id,
          item_id
        ) VALUES (?, ?)
        ON DUPLICATE KEY UPDATE
          created_at = created_at
      `,
      [session?.userId ?? "", itemId]
    );
  } finally {
    connection.release();
  }

  return {
    itemId,
    saved: true
  };
}

export async function removeItemFromWishlist(session, itemId) {
  const connection = await getDbPool().getConnection();

  try {
    await connection.execute(
      `
        DELETE FROM merch_wishlist_entries
        WHERE user_id = ?
          AND item_id = ?
      `,
      [session?.userId ?? "", itemId]
    );
  } finally {
    connection.release();
  }

  return {
    itemId,
    saved: false
  };
}

export async function createMerchItem(payload, actorUserId = null) {
  await ensureDefaultMerchCatalogSeeded();

  const nextItem = buildPersistedMerchPayload(payload);
  const createdImageReferences = [];
  const connection = await getDbPool().getConnection();

  try {
    const materializedColorVariants = await resolveMerchColorVariantImageReferences(
      nextItem.itemId,
      nextItem.colorVariants,
      createdImageReferences
    );

    await connection.beginTransaction();
    await insertMerchItemRecord(
      connection,
      {
        ...nextItem,
        colorVariants: materializedColorVariants
      },
      {
        createdBy: actorUserId,
        updatedBy: actorUserId
      }
    );
    await touchMerchRuntimeState(connection);
    await connection.commit();
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}

    await cleanupManagedMediaFiles(createdImageReferences);
    normalizeCreateError(error);
  } finally {
    connection.release();
  }

  return getReadableMerchItemById(
    {
      roleCodes: MERCH_MANAGER_ROLE_CODES,
      userId: actorUserId
    },
    nextItem.itemId
  );
}

export async function updateMerchItem(itemId, payload, actorUserId = null) {
  await ensureDefaultMerchCatalogSeeded();

  const connection = await getDbPool().getConnection();
  const createdImageReferences = [];

  try {
    await connection.beginTransaction();

    const existingRow = await getMerchRecordById(connection, itemId);

    if (!existingRow) {
      throw createDomainError(
        "MERCH_ITEM_NOT_FOUND",
        "No hemos encontrado el articulo solicitado.",
        404
      );
    }

    const existingItem = mapMerchRow(existingRow);
    const nextItem = buildPersistedMerchPayload(
      {
        ...payload,
        itemId
      },
      existingItem
    );
    const materializedColorVariants = await resolveMerchColorVariantImageReferences(
      itemId,
      nextItem.colorVariants,
      createdImageReferences
    );

    // Keep replaced gallery media available for stale tabs and installed PWAs
    // that may still render previous URLs before their API cache refreshes.
    await connection.execute(
      `
        UPDATE merch_items
        SET
          name = ?,
          short_name = ?,
          collection_label = ?,
          spotlight_label = ?,
          price = ?,
          price_coins = ?,
          overview = ?,
          story = ?,
          description = ?,
          availability_label = ?,
          return_policy_label = ?,
          material_and_care = ?,
          fit_and_size = ?,
          badges_json = ?,
          fit_tags_json = ?,
          specifications_json = ?,
          artwork_json = ?,
          color_variants_json = ?,
          size_options_json = ?,
          length_options_json = ?,
          inventory_json = ?,
          default_size = ?,
          default_length = ?,
          sort_order = ?,
          is_published = ?,
          updated_by = ?,
          updated_at = UTC_TIMESTAMP(3)
        WHERE item_id = ?
        LIMIT 1
      `,
      [
        nextItem.name,
        nextItem.shortName,
        nextItem.categoryLabel,
        "",
        nextItem.priceCoins,
        nextItem.priceCoins,
        nextItem.overview,
        "",
        nextItem.description,
        DEFAULT_AVAILABILITY_LABEL,
        DEFAULT_RETURN_POLICY_LABEL,
        nextItem.materialAndCare,
        "",
        stringifyJsonValue([]),
        stringifyJsonValue([nextItem.garmentType]),
        stringifyJsonValue(nextItem.specifications),
        stringifyJsonValue(nextItem.artwork),
        stringifyJsonValue(materializedColorVariants),
        stringifyJsonValue(nextItem.sizes),
        stringifyJsonValue([MERCH_SINGLE_LENGTH]),
        stringifyJsonValue(expandMerchInventoryEntriesForPersistence(nextItem.inventoryEntries)),
        nextItem.defaultSize,
        MERCH_SINGLE_LENGTH,
        nextItem.sortOrder,
        nextItem.isPublished,
        actorUserId,
        itemId
      ]
    );

    await touchMerchRuntimeState(connection);
    await connection.commit();
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}

    await cleanupManagedMediaFiles(createdImageReferences);
    throw error;
  } finally {
    connection.release();
  }

  return getReadableMerchItemById(
    {
      roleCodes: MERCH_MANAGER_ROLE_CODES,
      userId: actorUserId
    },
    itemId
  );
}

export async function deleteMerchItem(itemId) {
  const connection = await getDbPool().getConnection();
  let obsoleteManagedImageReferences = [];

  try {
    await connection.beginTransaction();

    const existingRow = await getMerchRecordById(connection, itemId);

    if (!existingRow) {
      throw createDomainError(
        "MERCH_ITEM_NOT_FOUND",
        "No hemos encontrado el articulo solicitado.",
        404
      );
    }

    const existingItem = mapMerchRow(existingRow);
    obsoleteManagedImageReferences = collectManagedGalleryImageReferences(existingItem.colorVariants);

    await connection.execute(
      `
        DELETE FROM merch_items
        WHERE item_id = ?
        LIMIT 1
      `,
      [itemId]
    );

    await touchMerchRuntimeState(connection);
    await connection.commit();
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}

    throw error;
  } finally {
    connection.release();
  }

  if (obsoleteManagedImageReferences.length) {
    await cleanupManagedMediaFiles(obsoleteManagedImageReferences);
  }

  return {
    itemId
  };
}
