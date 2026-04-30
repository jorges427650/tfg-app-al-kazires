/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/merch/merchRoutes.js
 * Modulo principal: server/merch
 * Rol del fichero: Router Express del dominio merch backend. Declara endpoints HTTP, validacion de entrada, permisos y respuestas normalizadas.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/access/roleAccess.js
 * - apps/web/server/auth/authorization/guards.js
 * - apps/web/server/http/routeToolkit.js
 * - apps/web/server/merch/merchRepository.js
 * - apps/web/server/merch/merchSchema.js
 *
 * Puntos de entrada / bloques principales:
 * - GET /merch/items
 * - GET /merch/items/:itemId
 * - GET /merch/wishlist
 * - POST /merch/wishlist/:itemId
 * - DELETE /merch/wishlist/:itemId
 * - POST /merch/items
 * - PUT /merch/items/:itemId
 * - DELETE /merch/items/:itemId
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Router } from "express";
import { MERCH_MANAGER_ROLE_CODES } from "../../domain/access/roleAccess.js";
import {
  attachAuthSession,
  requireAuthenticatedSession,
  requireRole
} from "../auth/authorization/guards.js";
import { createRouteHandler, sendJson } from "../http/routeToolkit.js";
import {
  addItemToWishlist,
  createMerchItem,
  deleteMerchItem,
  getReadableMerchItemById,
  listReadableMerchItems,
  listWishlistItems,
  removeItemFromWishlist,
  updateMerchItem
} from "./merchRepository.js";
import {
  createMerchOrder,
  listManageableMerchOrders,
  listOwnMerchOrders,
  openMerchOrderDispute,
  updateMerchOrderStatus
} from "./merchOrderRepository.js";
import {
  createMerchOrderDisputeSchema,
  createMerchOrderSchema,
  createMerchItemSchema,
  merchItemParamsSchema,
  merchOrderParamsSchema,
  merchWishlistParamsSchema,
  updateMerchOrderStatusSchema,
  updateMerchItemSchema
} from "./merchSchema.js";

export const merchRouter = Router();

merchRouter.use(attachAuthSession);
merchRouter.use(requireAuthenticatedSession);

merchRouter.get(
  "/merch/items",
  createRouteHandler(
    {
      fallbackCode: "MERCH_LIST_ERROR",
      fallbackMessage: "No se pudo recuperar el catalogo de tienda."
    },
    async (req, res) => {
      const items = await listReadableMerchItems(req.authSession);

      sendJson(res, {
        data: {
          items
        }
      });
    }
  )
);

merchRouter.get(
  "/merch/items/:itemId",
  createRouteHandler(
    {
      fallbackCode: "MERCH_DETAIL_ERROR",
      fallbackMessage: "No se pudo recuperar el detalle del articulo.",
      validationMessage: "El articulo solicitado no es valido."
    },
    async (req, res) => {
      const params = merchItemParamsSchema.parse(req.params ?? {});
      const item = await getReadableMerchItemById(req.authSession, params.itemId);

      sendJson(res, {
        data: {
          item
        }
      });
    }
  )
);

merchRouter.get(
  "/merch/wishlist",
  createRouteHandler(
    {
      fallbackCode: "MERCH_WISHLIST_LIST_ERROR",
      fallbackMessage: "No se pudo recuperar la lista de deseos."
    },
    async (req, res) => {
      const items = await listWishlistItems(req.authSession);

      sendJson(res, {
        data: {
          items
        }
      });
    }
  )
);

merchRouter.post(
  "/merch/wishlist/:itemId",
  createRouteHandler(
    {
      fallbackCode: "MERCH_WISHLIST_SAVE_ERROR",
      fallbackMessage: "No se pudo guardar el articulo en la lista de deseos.",
      validationMessage: "El articulo seleccionado no es valido."
    },
    async (req, res) => {
      const params = merchWishlistParamsSchema.parse(req.params ?? {});
      const result = await addItemToWishlist(req.authSession, params.itemId);

      sendJson(res, {
        message: "Articulo guardado en la lista de deseos.",
        data: result
      });
    }
  )
);

merchRouter.delete(
  "/merch/wishlist/:itemId",
  createRouteHandler(
    {
      fallbackCode: "MERCH_WISHLIST_REMOVE_ERROR",
      fallbackMessage: "No se pudo quitar el articulo de la lista de deseos.",
      validationMessage: "El articulo seleccionado no es valido."
    },
    async (req, res) => {
      const params = merchWishlistParamsSchema.parse(req.params ?? {});
      const result = await removeItemFromWishlist(req.authSession, params.itemId);

      sendJson(res, {
        message: "Articulo retirado de la lista de deseos.",
        data: result
      });
    }
  )
);

merchRouter.get(
  "/merch/orders",
  createRouteHandler(
    {
      fallbackCode: "MERCH_ORDER_LIST_ERROR",
      fallbackMessage: "No se pudo recuperar el seguimiento de pedidos."
    },
    async (req, res) => {
      const orders = await listOwnMerchOrders(req.authSession);

      sendJson(res, {
        data: {
          orders
        }
      });
    }
  )
);

merchRouter.post(
  "/merch/orders",
  createRouteHandler(
    {
      fallbackCode: "MERCH_ORDER_CREATE_ERROR",
      fallbackMessage: "No se pudo preparar el pedido.",
      validationMessage: "Revisa las prendas del pedido."
    },
    async (req, res) => {
      const payload = createMerchOrderSchema.parse(req.body ?? {});
      const order = await createMerchOrder(req.authSession, payload);

      sendJson(res, {
        status: 201,
        message: "Pedido recibido correctamente.",
        data: {
          order
        }
      });
    }
  )
);

merchRouter.post(
  "/merch/orders/:orderId/dispute",
  createRouteHandler(
    {
      fallbackCode: "MERCH_ORDER_DISPUTE_ERROR",
      fallbackMessage: "No se pudo abrir la disputa o devolucion.",
      validationMessage: "Revisa el motivo de la disputa."
    },
    async (req, res) => {
      const params = merchOrderParamsSchema.parse(req.params ?? {});
      const payload = createMerchOrderDisputeSchema.parse(req.body ?? {});
      const order = await openMerchOrderDispute(req.authSession, params.orderId, payload.reason);

      sendJson(res, {
        message: "Disputa o devolucion abierta correctamente.",
        data: {
          order
        }
      });
    }
  )
);

merchRouter.get(
  "/merch/admin/orders",
  requireRole(MERCH_MANAGER_ROLE_CODES),
  createRouteHandler(
    {
      fallbackCode: "MERCH_ADMIN_ORDER_LIST_ERROR",
      fallbackMessage: "No se pudo recuperar la gestion de pedidos."
    },
    async (_req, res) => {
      const orders = await listManageableMerchOrders();

      sendJson(res, {
        data: {
          orders
        }
      });
    }
  )
);

merchRouter.patch(
  "/merch/admin/orders/:orderId/status",
  requireRole(MERCH_MANAGER_ROLE_CODES),
  createRouteHandler(
    {
      fallbackCode: "MERCH_ADMIN_ORDER_STATUS_ERROR",
      fallbackMessage: "No se pudo actualizar el estado del pedido.",
      validationMessage: "El estado del pedido no es valido."
    },
    async (req, res) => {
      const params = merchOrderParamsSchema.parse(req.params ?? {});
      const payload = updateMerchOrderStatusSchema.parse(req.body ?? {});
      const order = await updateMerchOrderStatus(
        params.orderId,
        payload.status,
        req.authSession?.userId ?? null
      );

      sendJson(res, {
        message: "Estado del pedido actualizado.",
        data: {
          order
        }
      });
    }
  )
);

merchRouter.post(
  "/merch/items",
  requireRole(MERCH_MANAGER_ROLE_CODES),
  createRouteHandler(
    {
      fallbackCode: "MERCH_CREATE_ERROR",
      fallbackMessage: "No se pudo crear el articulo.",
      validationMessage: "Revisa los datos del articulo."
    },
    async (req, res) => {
      const payload = createMerchItemSchema.parse(req.body ?? {});
      const item = await createMerchItem(payload, req.authSession?.userId ?? null);

      sendJson(res, {
        status: 201,
        message: "Articulo creado correctamente.",
        data: {
          item
        }
      });
    }
  )
);

merchRouter.put(
  "/merch/items/:itemId",
  requireRole(MERCH_MANAGER_ROLE_CODES),
  createRouteHandler(
    {
      fallbackCode: "MERCH_UPDATE_ERROR",
      fallbackMessage: "No se pudo actualizar el articulo.",
      validationMessage: "Revisa los datos del articulo."
    },
    async (req, res) => {
      const params = merchItemParamsSchema.parse(req.params ?? {});
      const payload = updateMerchItemSchema.parse(req.body ?? {});
      const item = await updateMerchItem(params.itemId, payload, req.authSession?.userId ?? null);

      sendJson(res, {
        message: "Articulo actualizado correctamente.",
        data: {
          item
        }
      });
    }
  )
);

merchRouter.delete(
  "/merch/items/:itemId",
  requireRole(MERCH_MANAGER_ROLE_CODES),
  createRouteHandler(
    {
      fallbackCode: "MERCH_DELETE_ERROR",
      fallbackMessage: "No se pudo eliminar el articulo.",
      validationMessage: "El articulo seleccionado no es valido."
    },
    async (req, res) => {
      const params = merchItemParamsSchema.parse(req.params ?? {});
      const result = await deleteMerchItem(params.itemId);

      sendJson(res, {
        message: "Articulo eliminado correctamente.",
        data: result
      });
    }
  )
);

