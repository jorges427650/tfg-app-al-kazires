/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/merch/merchOrderRepository.js
 * Modulo principal: server/merch
 * Rol del fichero: Repositorio de pedidos de tienda. Gestiona solicitudes de usuario, seguimiento, estados de backoffice y disputas/devoluciones.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-26
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/merch/merchModel.js
 * - apps/web/domain/merch/merchOrders.js
 * - apps/web/server/db/pool.js
 * - apps/web/server/merch/merchRepository.js
 * - apps/web/server/shared/domainError.js
 *
 * Puntos de entrada / bloques principales:
 * - createMerchOrder()
 * - listOwnMerchOrders()
 * - listManageableMerchOrders()
 * - updateMerchOrderStatus()
 * - openMerchOrderDispute()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { randomUUID } from "node:crypto";
import {
  MERCH_SINGLE_LENGTH,
  getMerchInventoryQuantity,
  normalizeMerchColorVariants,
  normalizeMerchInventoryEntries,
  normalizeMerchOptionArray
} from "../../domain/merch/merchModel.js";
import {
  MERCH_ORDER_STATUS_LABELS,
  canOpenMerchOrderDispute,
  getMerchOrderStatusTimestampField,
  normalizeMerchOrderStatus
} from "../../domain/merch/merchOrders.js";
import { getDbPool } from "../db/pool.js";
import {
  notifyMerchOrderCreated,
  notifyMerchOrderDisputeOpened,
  notifyMerchOrderStatusChanged
} from "../notifications/domainNotifications.js";
import { createDomainError } from "../shared/domainError.js";

const COIN_REASON_MERCH_ORDER = "MERCH_ORDER";
const MERCH_RUNTIME_STATE_ID = 1;
const ORDER_STATUS_TIMESTAMP_COLUMNS = {
  receivedAt: "received_at",
  preparedAt: "prepared_at",
  deliveredAt: "delivered_at"
};

const MERCH_ORDER_SELECT_COLUMNS = `
  SELECT
    o.order_id AS orderId,
    o.user_id AS userId,
    u.full_name AS userFullName,
    u.email AS userEmail,
    o.status,
    o.total_coins AS totalCoins,
    o.total_quantity AS totalQuantity,
    o.notes,
    o.dispute_reason AS disputeReason,
    o.dispute_opened_at AS disputeOpenedAt,
    o.received_at AS receivedAt,
    o.prepared_at AS preparedAt,
    o.delivered_at AS deliveredAt,
    o.created_by AS createdBy,
    o.updated_by AS updatedBy,
    o.created_at AS createdAt,
    o.updated_at AS updatedAt,
    l.line_id AS lineId,
    l.item_id AS itemId,
    l.item_name AS itemName,
    l.color_id AS colorId,
    l.color_label AS colorLabel,
    l.swatch,
    l.size,
    l.photo_url AS photoUrl,
    l.unit_price_coins AS unitPriceCoins,
    l.quantity,
    l.line_total_coins AS lineTotalCoins
  FROM merch_orders o
  INNER JOIN users u
    ON u.user_id = o.user_id
  LEFT JOIN merch_order_lines l
    ON l.order_id = o.order_id
`;

function normalizeText(value) {
  return String(value ?? "").trim();
}

function normalizeQuantity(value) {
  const quantity = Number.parseInt(value, 10);
  return Number.isFinite(quantity) ? Math.max(1, Math.min(99, quantity)) : 1;
}

function normalizeInventoryQuantity(value) {
  const quantity = Number.parseInt(value, 10);
  return Number.isFinite(quantity) ? Math.max(0, Math.min(999, quantity)) : 0;
}

function normalizeCoins(value) {
  const coins = Number.parseInt(value, 10);
  return Number.isFinite(coins) ? Math.max(0, coins) : 0;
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
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function toNumber(value) {
  const parsedValue = Number(value);
  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function buildOrderNotFoundError() {
  return createDomainError(
    "MERCH_ORDER_NOT_FOUND",
    "No hemos encontrado el pedido solicitado.",
    404
  );
}

function buildMerchItemNotFoundError() {
  return createDomainError(
    "MERCH_ITEM_NOT_FOUND",
    "No hemos encontrado el articulo solicitado.",
    404
  );
}

function buildStockUnavailableError(item, requestedLine) {
  const selectedSize = normalizeText(requestedLine?.size);
  const selectedColor = normalizeText(requestedLine?.colorLabel || requestedLine?.colorId);

  return createDomainError(
    "MERCH_ORDER_STOCK_UNAVAILABLE",
    `No hay stock suficiente para ${item?.name ?? "la prenda seleccionada"}${
      selectedSize ? ` en talla ${selectedSize}` : ""
    }${selectedColor ? ` (${selectedColor})` : ""}.`,
    409
  );
}

function buildInsufficientCoinsError({ coinBalance, totalCoins }) {
  return createDomainError(
    "MERCH_ORDER_INSUFFICIENT_COINS",
    `No tienes coins suficientes para este pedido. Necesitas ${totalCoins} y tienes ${coinBalance}.`,
    409
  );
}

function buildEmptyOrderError() {
  return createDomainError(
    "MERCH_ORDER_EMPTY",
    "Anade al menos una prenda al pedido antes de confirmarlo.",
    400
  );
}

function buildMerchOrderDescription(orderId) {
  return `Canje tienda: pedido ${String(orderId).slice(0, 8).toUpperCase()}`;
}

function getInventoryKey(colorId, size) {
  return `${normalizeText(colorId)}::${normalizeText(size)}`;
}

function getVariantPhotoUrl(variant) {
  return normalizeText(
    variant?.gallery?.find((photo) => normalizeText(photo?.imageUrl))?.imageUrl
  );
}

function mapCheckoutMerchItemRow(row) {
  const colorVariants = normalizeMerchColorVariants(parseJsonColumn(row.colorVariantsJson, []));
  const sizes = normalizeMerchOptionArray(parseJsonColumn(row.sizeOptionsJson, []));
  const inventoryEntries = normalizeMerchInventoryEntries(
    parseJsonColumn(row.inventoryJson, []),
    {
      allowedColorIds: colorVariants.map((variant) => variant.colorId),
      allowedSizes: sizes
    }
  );
  const defaultSize = sizes.includes(normalizeText(row.defaultSize))
    ? normalizeText(row.defaultSize)
    : sizes[0] ?? "";

  return {
    itemId: normalizeText(row.itemId),
    name: normalizeText(row.name),
    priceCoins: normalizeCoins(row.priceCoins ?? row.price),
    colorVariants,
    sizes,
    inventoryEntries,
    defaultSize,
    defaultLength: normalizeText(row.defaultLength) || MERCH_SINGLE_LENGTH
  };
}

export function assertSufficientMerchOrderCoins({ coinBalance, totalCoins }) {
  const currentCoinBalance = normalizeCoins(coinBalance);
  const requiredCoins = normalizeCoins(totalCoins);

  if (requiredCoins > currentCoinBalance) {
    throw buildInsufficientCoinsError({
      coinBalance: currentCoinBalance,
      totalCoins: requiredCoins
    });
  }

  return {
    coinBalance: currentCoinBalance,
    totalCoins: requiredCoins,
    remainingCoins: currentCoinBalance - requiredCoins
  };
}

export function reserveMerchOrderInventoryEntries(inventoryEntries, records, item = {}) {
  const rawEntries = Array.isArray(inventoryEntries) ? inventoryEntries : [];
  const normalizedEntries = normalizeMerchInventoryEntries(rawEntries, {
    allowedColorIds: (item.colorVariants ?? []).map((variant) => variant.colorId),
    allowedSizes: item.sizes ?? []
  }).map((entry) => {
    const sourceEntry = rawEntries.find(
      (candidate) => getInventoryKey(candidate?.colorId, candidate?.size) === getInventoryKey(entry.colorId, entry.size)
    );

    return {
      ...entry,
      length: normalizeText(sourceEntry?.length) || normalizeText(item.defaultLength) || MERCH_SINGLE_LENGTH
    };
  });
  const entriesByKey = new Map(
    normalizedEntries.map((entry) => [getInventoryKey(entry.colorId, entry.size), { ...entry }])
  );

  for (const record of Array.isArray(records) ? records : []) {
    const key = getInventoryKey(record.colorId, record.size);
    const entry = entriesByKey.get(key);
    const requestedQuantity = normalizeQuantity(record.quantity);

    if (!entry || entry.quantity < requestedQuantity) {
      throw buildStockUnavailableError(item, record);
    }

    entry.quantity -= requestedQuantity;
  }

  return [...entriesByKey.values()]
    .filter((entry) => normalizeInventoryQuantity(entry.quantity) > 0)
    .map((entry) => ({
      colorId: entry.colorId,
      size: entry.size,
      length: entry.length || MERCH_SINGLE_LENGTH,
      quantity: normalizeInventoryQuantity(entry.quantity)
    }));
}

export function buildMerchOrderLineRecords(lines) {
  const records = (Array.isArray(lines) ? lines : []).map((line, index) => {
    const quantity = normalizeQuantity(line?.quantity);
    const unitPriceCoins = normalizeCoins(line?.priceCoins ?? line?.unitPriceCoins);

    return {
      itemId: normalizeText(line?.itemId),
      itemName: normalizeText(line?.name ?? line?.itemName) || "Prenda de tienda",
      colorId: normalizeText(line?.colorId),
      colorLabel: normalizeText(line?.colorLabel),
      swatch: normalizeText(line?.swatch),
      size: normalizeText(line?.size) || "Unica",
      photoUrl: normalizeText(line?.photoUrl),
      unitPriceCoins,
      quantity,
      lineTotalCoins: unitPriceCoins * quantity,
      sortOrder: index
    };
  });

  return {
    records,
    totalCoins: records.reduce((sum, record) => sum + record.lineTotalCoins, 0),
    totalQuantity: records.reduce((sum, record) => sum + record.quantity, 0)
  };
}

export function mapMerchOrderRows(rows, now = new Date()) {
  const ordersById = new Map();

  for (const row of Array.isArray(rows) ? rows : []) {
    const orderId = normalizeText(row?.orderId);

    if (!orderId) {
      continue;
    }

    if (!ordersById.has(orderId)) {
      const status = normalizeMerchOrderStatus(row.status);
      const disputeOpenedAt = toIsoString(row.disputeOpenedAt);
      const order = {
        orderId,
        userId: normalizeText(row.userId),
        user: {
          userId: normalizeText(row.userId),
          fullName: normalizeText(row.userFullName),
          email: normalizeText(row.userEmail)
        },
        status,
        statusLabel: MERCH_ORDER_STATUS_LABELS[status] ?? "Recibido",
        totalCoins: toNumber(row.totalCoins),
        totalQuantity: toNumber(row.totalQuantity),
        notes: normalizeText(row.notes),
        disputeReason: normalizeText(row.disputeReason),
        disputeOpenedAt,
        receivedAt: toIsoString(row.receivedAt),
        preparedAt: toIsoString(row.preparedAt),
        deliveredAt: toIsoString(row.deliveredAt),
        createdBy: normalizeText(row.createdBy) || null,
        updatedBy: normalizeText(row.updatedBy) || null,
        createdAt: toIsoString(row.createdAt),
        updatedAt: toIsoString(row.updatedAt),
        lines: []
      };
      const disputeAvailability = canOpenMerchOrderDispute(order, now);

      order.canOpenDispute = disputeAvailability.allowed;
      order.disputeAvailabilityReason = disputeAvailability.reason;
      order.disputeDeadlineAt = toIsoString(disputeAvailability.deadline);

      ordersById.set(orderId, order);
    }

    const order = ordersById.get(orderId);

    if (row.lineId != null) {
      const quantity = normalizeQuantity(row.quantity);
      const unitPriceCoins = normalizeCoins(row.unitPriceCoins);

      order.lines.push({
        lineId: row.lineId,
        itemId: normalizeText(row.itemId),
        name: normalizeText(row.itemName),
        colorId: normalizeText(row.colorId),
        colorLabel: normalizeText(row.colorLabel),
        swatch: normalizeText(row.swatch),
        size: normalizeText(row.size),
        photoUrl: normalizeText(row.photoUrl),
        unitPriceCoins,
        quantity,
        lineTotalCoins: normalizeCoins(row.lineTotalCoins) || unitPriceCoins * quantity
      });
    }

    order.totalQuantity = order.lines.reduce((sum, line) => sum + line.quantity, 0);
  }

  return [...ordersById.values()];
}

async function getCheckoutUserForUpdate(connection, userId) {
  const [userRows] = await connection.execute(
    `
      SELECT
        coin_balance AS coinBalance
      FROM users
      WHERE user_id = ?
        AND deleted_at IS NULL
      LIMIT 1
      FOR UPDATE
    `,
    [userId]
  );
  const userRow = userRows[0] ?? null;

  if (!userRow) {
    throw createDomainError("AUTH_USER_NOT_FOUND", "La cuenta ya no esta disponible.", 404);
  }

  return {
    coinBalance: normalizeCoins(userRow.coinBalance)
  };
}

async function getCheckoutMerchItemForUpdate(connection, itemId) {
  const [rows] = await connection.execute(
    `
      SELECT
        item_id AS itemId,
        name,
        price AS price,
        price_coins AS priceCoins,
        color_variants_json AS colorVariantsJson,
        size_options_json AS sizeOptionsJson,
        inventory_json AS inventoryJson,
        default_size AS defaultSize,
        default_length AS defaultLength
      FROM merch_items
      WHERE item_id = ?
        AND is_published = TRUE
      LIMIT 1
      FOR UPDATE
    `,
    [itemId]
  );
  const row = rows[0] ?? null;

  if (!row) {
    throw buildMerchItemNotFoundError();
  }

  return mapCheckoutMerchItemRow(row);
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

async function debitMerchOrderCoins(connection, { userId, orderId, totalCoins, coinBalance }) {
  const debit = assertSufficientMerchOrderCoins({ coinBalance, totalCoins });

  if (debit.totalCoins <= 0) {
    return debit;
  }

  await connection.execute(
    `
      INSERT INTO user_coin_ledger (
        entry_id,
        user_id,
        delta_coins,
        reason_code,
        merch_order_id,
        description,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())
    `,
    [
      randomUUID(),
      userId,
      -debit.totalCoins,
      COIN_REASON_MERCH_ORDER,
      orderId,
      buildMerchOrderDescription(orderId)
    ]
  );

  const [updateResult] = await connection.execute(
    `
      UPDATE users
      SET coin_balance = coin_balance - ?
      WHERE user_id = ?
        AND deleted_at IS NULL
        AND coin_balance >= ?
      LIMIT 1
    `,
    [debit.totalCoins, userId, debit.totalCoins]
  );

  if (Number(updateResult?.affectedRows ?? 0) !== 1) {
    throw buildInsufficientCoinsError({
      coinBalance: debit.coinBalance,
      totalCoins: debit.totalCoins
    });
  }

  return debit;
}

async function resolveOrderLinesForCheckout(connection, lines) {
  const sourceLines = Array.isArray(lines) ? lines : [];
  const itemIds = [
    ...new Set(
      sourceLines
        .map((line) => normalizeText(line?.itemId))
        .filter(Boolean)
    )
  ].sort();
  const checkoutItems = new Map();

  for (const itemId of itemIds) {
    checkoutItems.set(itemId, await getCheckoutMerchItemForUpdate(connection, itemId));
  }

  const resolvedLines = [];

  for (const line of sourceLines) {
    const itemId = normalizeText(line.itemId);
    const item = checkoutItems.get(itemId);
    const requestedColorId = normalizeText(line.colorId);
    const selectedColor = requestedColorId
      ? item?.colorVariants?.find((variant) => variant.colorId === requestedColorId) ?? null
      : item?.colorVariants?.[0] ?? null;
    const selectedSize = normalizeText(line.size) || normalizeText(item?.defaultSize || item?.sizes?.[0]);
    const requestedQuantity = normalizeQuantity(line.quantity);
    const availableQuantity = getMerchInventoryQuantity(
      item?.inventoryEntries,
      selectedColor?.colorId,
      selectedSize
    );

    if (!item || !selectedColor || !item.sizes.includes(selectedSize) || availableQuantity < requestedQuantity) {
      throw buildStockUnavailableError(item, {
        ...line,
        colorId: selectedColor?.colorId,
        colorLabel: selectedColor?.label,
        size: selectedSize
      });
    }

    resolvedLines.push({
      ...line,
      itemId: item.itemId,
      name: item.name,
      colorId: selectedColor?.colorId ?? "",
      colorLabel: selectedColor?.label ?? "",
      swatch: selectedColor?.swatch ?? "",
      size: selectedSize,
      photoUrl: getVariantPhotoUrl(selectedColor),
      priceCoins: item.priceCoins
    });
  }

  return {
    checkoutItems,
    resolvedLines
  };
}

async function getOrderRowsById(connection, orderId, { userId = null } = {}) {
  const params = [orderId];
  const ownerClause = userId ? "AND o.user_id = ?" : "";

  if (userId) {
    params.push(userId);
  }

  const [rows] = await connection.execute(
    `
      ${MERCH_ORDER_SELECT_COLUMNS}
      WHERE o.order_id = ?
      ${ownerClause}
      ORDER BY l.sort_order ASC, l.line_id ASC
    `,
    params
  );

  return rows;
}

async function getOrderById(connection, orderId, { userId = null } = {}) {
  const rows = await getOrderRowsById(connection, orderId, { userId });
  const [order] = mapMerchOrderRows(rows);

  if (!order) {
    throw buildOrderNotFoundError();
  }

  return order;
}

export async function createMerchOrder(session, payload) {
  const userId = normalizeText(session?.userId);

  if (!userId) {
    throw createDomainError(
      "MERCH_ORDER_AUTH_REQUIRED",
      "Necesitas iniciar sesion para solicitar un pedido.",
      401
    );
  }

  const orderId = randomUUID();
  const connection = await getDbPool().getConnection();

  try {
    await connection.beginTransaction();

    const checkoutUser = await getCheckoutUserForUpdate(connection, userId);
    const { checkoutItems, resolvedLines } = await resolveOrderLinesForCheckout(
      connection,
      payload?.lines
    );
    const { records, totalCoins, totalQuantity } = buildMerchOrderLineRecords(resolvedLines);

    if (!records.length || totalQuantity <= 0) {
      throw buildEmptyOrderError();
    }

    assertSufficientMerchOrderCoins({
      coinBalance: checkoutUser.coinBalance,
      totalCoins
    });

    const inventoryUpdates = [];

    for (const [itemId, item] of checkoutItems) {
      const itemRecords = records.filter((record) => record.itemId === itemId);

      if (!itemRecords.length) {
        continue;
      }

      inventoryUpdates.push({
        itemId,
        inventoryJson: stringifyJsonValue(
          reserveMerchOrderInventoryEntries(item.inventoryEntries, itemRecords, item)
        )
      });
    }

    await connection.execute(
      `
        INSERT INTO merch_orders (
          order_id,
          user_id,
          status,
          total_coins,
          total_quantity,
          notes,
          created_by,
          updated_by
        ) VALUES (?, ?, 'recibido', ?, ?, ?, ?, ?)
      `,
      [orderId, userId, totalCoins, totalQuantity, normalizeText(payload?.notes), userId, userId]
    );

    await debitMerchOrderCoins(connection, {
      userId,
      orderId,
      totalCoins,
      coinBalance: checkoutUser.coinBalance
    });

    for (const record of records) {
      await connection.execute(
        `
          INSERT INTO merch_order_lines (
            order_id,
            item_id,
            item_name,
            color_id,
            color_label,
            swatch,
            size,
            photo_url,
            unit_price_coins,
            quantity,
            line_total_coins,
            sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          orderId,
          record.itemId,
          record.itemName,
          record.colorId,
          record.colorLabel,
          record.swatch,
          record.size,
          record.photoUrl,
          record.unitPriceCoins,
          record.quantity,
          record.lineTotalCoins,
          record.sortOrder
        ]
      );
    }

    for (const update of inventoryUpdates) {
      await connection.execute(
        `
          UPDATE merch_items
          SET
            inventory_json = ?,
            updated_by = ?,
            updated_at = UTC_TIMESTAMP(3)
          WHERE item_id = ?
          LIMIT 1
        `,
        [update.inventoryJson, userId, update.itemId]
      );
    }

    if (inventoryUpdates.length) {
      await touchMerchRuntimeState(connection);
    }

    await connection.commit();
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}

    throw error;
  } finally {
    connection.release();
  }

  const readConnection = await getDbPool().getConnection();
  let order;

  try {
    order = await getOrderById(readConnection, orderId, { userId });
  } finally {
    readConnection.release();
  }

  await notifyMerchOrderCreated(order);
  return order;
}

export async function listOwnMerchOrders(session) {
  const [rows] = await getDbPool().execute(
    `
      ${MERCH_ORDER_SELECT_COLUMNS}
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC, l.sort_order ASC, l.line_id ASC
      LIMIT 240
    `,
    [normalizeText(session?.userId)]
  );

  return mapMerchOrderRows(rows);
}

export async function listManageableMerchOrders() {
  const [rows] = await getDbPool().execute(
    `
      ${MERCH_ORDER_SELECT_COLUMNS}
      ORDER BY
        FIELD(o.status, 'recibido', 'preparado', 'entregado') ASC,
        o.created_at DESC,
        l.sort_order ASC,
        l.line_id ASC
      LIMIT 600
    `
  );

  return mapMerchOrderRows(rows);
}

export async function updateMerchOrderStatus(orderId, status, actorUserId = null) {
  const nextStatus = normalizeMerchOrderStatus(status);
  const timestampField = getMerchOrderStatusTimestampField(nextStatus);
  const timestampColumn = ORDER_STATUS_TIMESTAMP_COLUMNS[timestampField] ?? "received_at";
  const connection = await getDbPool().getConnection();
  let order;

  try {
    await connection.beginTransaction();
    const [result] = await connection.execute(
      `
        UPDATE merch_orders
        SET
          status = ?,
          ${timestampColumn} = COALESCE(${timestampColumn}, UTC_TIMESTAMP(3)),
          updated_by = ?,
          updated_at = UTC_TIMESTAMP(3)
        WHERE order_id = ?
        LIMIT 1
      `,
      [nextStatus, normalizeText(actorUserId) || null, orderId]
    );

    if (!result.affectedRows) {
      throw buildOrderNotFoundError();
    }

    await connection.commit();
    order = await getOrderById(connection, orderId);
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}

    throw error;
  } finally {
    connection.release();
  }

  await notifyMerchOrderStatusChanged(order);
  return order;
}

export async function openMerchOrderDispute(session, orderId, reason) {
  const userId = normalizeText(session?.userId);
  const connection = await getDbPool().getConnection();
  let order;

  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `
        SELECT
          order_id AS orderId,
          status,
          delivered_at AS deliveredAt,
          dispute_opened_at AS disputeOpenedAt
        FROM merch_orders
        WHERE order_id = ?
          AND user_id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [orderId, userId]
    );
    const row = rows[0] ?? null;

    if (!row) {
      throw buildOrderNotFoundError();
    }

    const disputeAvailability = canOpenMerchOrderDispute(
      {
        status: row.status,
        deliveredAt: toIsoString(row.deliveredAt),
        disputeOpenedAt: toIsoString(row.disputeOpenedAt)
      },
      new Date()
    );

    if (!disputeAvailability.allowed) {
      throw createDomainError(
        "MERCH_ORDER_DISPUTE_UNAVAILABLE",
        disputeAvailability.reason === "expired"
          ? "El plazo de 15 dias para abrir disputa o devolucion ya ha finalizado."
          : "Solo puedes abrir disputa o devolucion cuando el pedido esta entregado.",
        409
      );
    }

    await connection.execute(
      `
        UPDATE merch_orders
        SET
          dispute_reason = ?,
          dispute_opened_at = UTC_TIMESTAMP(3),
          updated_at = UTC_TIMESTAMP(3)
        WHERE order_id = ?
          AND user_id = ?
        LIMIT 1
      `,
      [normalizeText(reason), orderId, userId]
    );

    await connection.commit();
    order = await getOrderById(connection, orderId, { userId });
  } catch (error) {
    try {
      await connection.rollback();
    } catch {}

    throw error;
  } finally {
    connection.release();
  }

  await notifyMerchOrderDisputeOpened(order);
  return order;
}
