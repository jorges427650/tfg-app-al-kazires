/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/merch/merchSchema.js
 * Modulo principal: server/merch
 * Rol del fichero: Contrato de validacion del dominio merch backend. Define entradas aceptadas, restricciones, mensajes de error y normalizacion previa.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/merch/merchModel.js
 * - apps/web/server/media/imageReference.js
 *
 * Puntos de entrada / bloques principales:
 * - createMerchItemSchema
 * - updateMerchItemSchema
 * - merchItemParamsSchema
 * - merchWishlistParamsSchema
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { z } from "zod";
import { MERCH_ORDER_STATUSES } from "../../domain/merch/merchOrders.js";
import {
  MERCH_CATEGORY_OPTIONS,
  MERCH_GARMENT_TYPE_OPTIONS
} from "../../domain/merch/merchModel.js";
import { buildOptionalManagedImageReferenceSchema } from "../media/imageReference.js";

const merchItemIdSchema = z
  .string()
  .trim()
  .min(3)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa solo letras minusculas, numeros y guiones.");

const merchLongTextSchema = z.string().trim().max(5000).default("");
const merchOptionSchema = z.string().trim().min(1).max(12);
const merchHexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-f]{6}$/i, "Usa un color hexadecimal de 6 digitos.");

const merchSpecificationSchema = z.object({
  label: z.string().trim().min(1).max(48),
  value: z.string().trim().min(1).max(180)
});

const merchColorVariantSchema = z.object({
  colorId: merchItemIdSchema.max(40),
  label: z.string().trim().min(1).max(40),
  swatch: merchHexColorSchema,
  gallery: z
    .array(
      z.object({
        photoId: z.string().trim().min(1).max(80),
        label: z.string().trim().min(1).max(80),
        view: z.enum(["front", "quarter"]),
        imageUrl: buildOptionalManagedImageReferenceSchema({
          invalidMessage:
            "La imagen de la prenda debe ser una ruta interna gestionada o un data URL valido.",
          maxLength: 400000,
          tooLargeMessage: "La imagen de la prenda supera el tamano permitido."
        })
      })
    )
    .max(2)
    .optional()
});

const merchInventoryEntrySchema = z.object({
  colorId: merchItemIdSchema.max(40),
  size: merchOptionSchema,
  quantity: z.coerce.number().int().min(0).max(999)
});

const merchItemBaseShape = {
  name: z.string().trim().min(1).max(160),
  shortName: z.string().trim().min(1).max(80),
  categoryLabel: z.enum(MERCH_CATEGORY_OPTIONS),
  garmentType: z.enum(MERCH_GARMENT_TYPE_OPTIONS),
  priceCoins: z.coerce.number().int().min(0).max(100000),
  overview: z.string().trim().min(1).max(280),
  description: merchLongTextSchema,
  materialAndCare: merchLongTextSchema,
  specifications: z.array(merchSpecificationSchema).max(8).default([]),
  sizes: z.array(merchOptionSchema).min(1).max(16),
  defaultSize: merchOptionSchema,
  colorVariants: z.array(merchColorVariantSchema).min(1).max(6),
  inventoryEntries: z.array(merchInventoryEntrySchema).max(320).default([]),
  isPublished: z.boolean()
};

function withMerchCrossFieldValidation(schema) {
  return schema.superRefine((payload, context) => {
    const sizeSet = new Set(payload.sizes);
    const colorSet = new Set(payload.colorVariants.map((variant) => variant.colorId));

    if (!sizeSet.has(payload.defaultSize)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["defaultSize"],
        message: "La talla por defecto debe existir en la lista de tallas."
      });
    }

    for (const [index, entry] of payload.inventoryEntries.entries()) {
      if (!colorSet.has(entry.colorId)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["inventoryEntries", index, "colorId"],
          message: "El color del stock debe existir en las variantes del articulo."
        });
      }

      if (!sizeSet.has(entry.size)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["inventoryEntries", index, "size"],
          message: "La talla del stock debe existir en la lista de tallas."
        });
      }
    }
  });
}

export const createMerchItemSchema = withMerchCrossFieldValidation(
  z.object({
    itemId: merchItemIdSchema,
    ...merchItemBaseShape
  })
);

export const updateMerchItemSchema = withMerchCrossFieldValidation(
  z.object({
    ...merchItemBaseShape
  })
);

export const merchItemParamsSchema = z.object({
  itemId: merchItemIdSchema
});

export const merchWishlistParamsSchema = merchItemParamsSchema;

const merchOrderLineSchema = z.object({
  itemId: merchItemIdSchema,
  name: z.string().trim().min(1).max(160),
  colorId: merchItemIdSchema.max(40).or(z.literal("")).default(""),
  colorLabel: z.string().trim().max(80).default(""),
  swatch: merchHexColorSchema.or(z.literal("")).default(""),
  size: merchOptionSchema,
  photoUrl: z.string().trim().max(1000).default(""),
  priceCoins: z.coerce.number().int().min(0).max(100000),
  quantity: z.coerce.number().int().min(1).max(99)
});

export const createMerchOrderSchema = z.object({
  lines: z
    .array(merchOrderLineSchema, {
      error: "El pedido debe incluir al menos una prenda."
    })
    .min(1, "El pedido debe incluir al menos una prenda.")
    .max(20, "El pedido no puede incluir mas de 20 lineas."),
  notes: z.string().trim().max(500).default("")
});

export const updateMerchOrderStatusSchema = z.object({
  status: z.enum(MERCH_ORDER_STATUSES, {
    error: "El estado del pedido debe ser recibido, preparado o entregado."
  })
});

export const merchOrderParamsSchema = z.object({
  orderId: z.string().trim().uuid()
});

export const createMerchOrderDisputeSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Indica el motivo de la disputa o devolucion.")
    .max(500)
});
