/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/components/MerchItemEditorForm.jsx
 * Modulo principal: src/merch
 * Rol del fichero: Componente React reutilizable del dominio merch frontend. Encapsula la UI y la interaccion principal asociada a merch item editor form.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/merch/merchModel.js
 * - apps/web/src/merch/utils/merchGalleryImage.js
 * - apps/web/src/merch/components/MerchProductFigure.jsx
 * - apps/web/src/merch/utils/merchPresentation.js
 *
 * Puntos de entrada / bloques principales:
 * - MerchItemEditorForm()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect, useMemo, useState } from "react";
import {
  MERCH_CATEGORY_OPTIONS,
  MERCH_GARMENT_TYPE_OPTIONS,
  inferMerchArtwork
} from "../../../domain/merch/merchModel.js";
import {
  createMerchGalleryImageDataUrl,
  validateMerchGalleryImageFile
} from "../utils/merchGalleryImage.js";
import { MerchProductFigure } from "./MerchProductFigure.jsx";
import {
  formatMerchCategoryLabel,
  formatMerchCoins,
  formatMerchGarmentTypeLabel
} from "../utils/merchPresentation.js";

function sanitizeToken(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createGallerySlotKey(colorId, view) {
  return `${sanitizeToken(colorId)}::${view}`;
}

function createInventorySlotKey(colorId, size) {
  return `${sanitizeToken(colorId)}::${String(size ?? "").trim()}`;
}

const COMMON_MERCH_SIZE_OPTIONS = [
  "4",
  "6",
  "8",
  "10",
  "12",
  "14",
  "16",
  "XXS",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "3XL",
  "28",
  "30",
  "32",
  "34",
  "36",
  "38",
  "40",
  "42",
  "44",
  "Unica"
].map((size) => ({
  value: size,
  label: size
}));

const COMMON_MERCH_COLOR_OPTIONS = [
  { colorId: "rojo", label: "Rojo", swatch: "#c0392b" },
  { colorId: "granate", label: "Granate", swatch: "#7b2331" },
  { colorId: "naranja", label: "Naranja", swatch: "#e67e22" },
  { colorId: "amarillo", label: "Amarillo", swatch: "#f1c40f" },
  { colorId: "verde", label: "Verde", swatch: "#2e7d32" },
  { colorId: "azul", label: "Azul", swatch: "#1f5faa" },
  { colorId: "morado", label: "Morado", swatch: "#7d3c98" },
  { colorId: "rosa", label: "Rosa", swatch: "#d87093" },
  { colorId: "marron", label: "Marron", swatch: "#8d6e63" },
  { colorId: "gris", label: "Gris", swatch: "#7f8c8d" },
  { colorId: "negro", label: "Negro", swatch: "#1f1f1f" },
  { colorId: "blanco", label: "Blanco", swatch: "#f5f5f5" }
];

function orderSelectedValues(values, orderedValues) {
  const normalizedValues = Array.from(
    new Set(
      (Array.isArray(values) ? values : [])
        .map((value) => String(value ?? "").trim())
        .filter(Boolean)
    )
  );

  const selectedSet = new Set(normalizedValues);
  const orderedSelection = orderedValues.filter((value) => selectedSet.has(value));

  return normalizedValues.reduce((result, value) => {
    if (!result.includes(value)) {
      result.push(value);
    }

    return result;
  }, orderedSelection);
}

function pruneInventoryBySelection(inventoryBySlot, selectedColorIds, selectedSizes) {
  const colorSet = new Set(selectedColorIds);
  const sizeSet = new Set(selectedSizes);
  const nextInventoryBySlot = {};

  for (const [slotKey, quantity] of Object.entries(inventoryBySlot ?? {})) {
    const [colorId, size] = slotKey.split("::");

    if (!colorSet.has(colorId) || !sizeSet.has(size)) {
      continue;
    }

    nextInventoryBySlot[slotKey] = String(quantity ?? "").trim();
  }

  return nextInventoryBySlot;
}

function buildAvailableSizeOptions(item) {
  const optionMap = new Map(COMMON_MERCH_SIZE_OPTIONS.map((option) => [option.value, option]));

  for (const size of Array.isArray(item?.sizes) ? item.sizes : []) {
    const normalizedSize = String(size ?? "").trim();

    if (!normalizedSize) {
      continue;
    }

    optionMap.set(normalizedSize, {
      value: normalizedSize,
      label: normalizedSize
    });
  }

  return [...optionMap.values()];
}

function buildAvailableColorOptions(item) {
  const optionMap = new Map(
    COMMON_MERCH_COLOR_OPTIONS.map((option) => [option.colorId, option])
  );

  for (const variant of Array.isArray(item?.colorVariants) ? item.colorVariants : []) {
    const colorId = sanitizeToken(variant?.colorId);
    const label = String(variant?.label ?? "").trim() || colorId;
    const swatch = /^#[0-9a-f]{6}$/i.test(String(variant?.swatch ?? "").trim())
      ? String(variant.swatch).trim()
      : optionMap.get(colorId)?.swatch ?? "#7d7a6a";

    if (!colorId) {
      continue;
    }

    optionMap.set(colorId, {
      colorId,
      label,
      swatch
    });
  }

  return [...optionMap.values()];
}

function createEmptyMerchDraft() {
  return {
    itemId: "",
    name: "",
    shortName: "",
    categoryLabel: "grupo",
    garmentType: "camiseta",
    priceCoins: "0",
    overview: "",
    description: "",
    materialAndCare: "",
    specificationsText: "",
    selectedSizes: [],
    defaultSize: "",
    selectedColorIds: [],
    inventoryBySlot: {},
    isPublished: true,
    galleryImageMap: {}
  };
}

function parsePipeLines(value, expectedColumns, label) {
  const lines = String(value ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line, index) => {
    const segments = line
      .split("|")
      .map((segment) => segment.trim())
      .filter(Boolean);

    if (segments.length !== expectedColumns) {
      throw new Error(`${label}: revisa la linea ${index + 1}.`);
    }

    return segments;
  });
}

function buildGalleryImageMapFromItem(item) {
  const galleryImageMap = {};

  for (const variant of Array.isArray(item?.colorVariants) ? item.colorVariants : []) {
    for (const photo of Array.isArray(variant.gallery) ? variant.gallery : []) {
      if (typeof photo?.imageUrl === "string" && photo.imageUrl.trim().length) {
        galleryImageMap[createGallerySlotKey(variant.colorId, photo.view)] = photo.imageUrl.trim();
      }
    }
  }

  return galleryImageMap;
}

function buildInventoryBySlotFromItem(item) {
  const inventoryBySlot = {};

  for (const entry of Array.isArray(item?.inventoryEntries) ? item.inventoryEntries : []) {
    const slotKey = createInventorySlotKey(entry.colorId, entry.size);
    const currentQuantity = Number.parseInt(inventoryBySlot[slotKey] ?? "0", 10) || 0;
    const nextQuantity = currentQuantity + Number(entry.quantity ?? 0);

    if (nextQuantity > 0) {
      inventoryBySlot[slotKey] = String(nextQuantity);
    }
  }

  return inventoryBySlot;
}

function createMerchDraftFromItem(item) {
  if (!item) {
    return createEmptyMerchDraft();
  }

  return {
    itemId: item.itemId ?? "",
    name: item.name ?? "",
    shortName: item.shortName ?? "",
    categoryLabel: item.categoryLabel ?? "grupo",
    garmentType: item.garmentType ?? "camiseta",
    priceCoins: String(item.priceCoins ?? 0),
    overview: item.overview ?? "",
    description: item.description ?? "",
    materialAndCare: item.materialAndCare ?? "",
    specificationsText: Array.isArray(item.specifications)
      ? item.specifications.map((specification) => `${specification.label} | ${specification.value}`).join("\n")
      : "",
    selectedSizes: Array.isArray(item.sizes) ? item.sizes.map((size) => String(size ?? "").trim()).filter(Boolean) : [],
    defaultSize: item.defaultSize ?? "",
    selectedColorIds: Array.isArray(item.colorVariants)
      ? item.colorVariants
          .map((variant) => sanitizeToken(variant?.colorId))
          .filter(Boolean)
      : [],
    inventoryBySlot: buildInventoryBySlotFromItem(item),
    isPublished: Boolean(item.isPublished),
    galleryImageMap: buildGalleryImageMapFromItem(item)
  };
}

function buildPayloadFromDraft(draft, mode, availableColorOptionsById) {
  const sizes = (Array.isArray(draft.selectedSizes) ? draft.selectedSizes : [])
    .map((size) => String(size ?? "").trim())
    .filter(Boolean);
  const colorVariants = (Array.isArray(draft.selectedColorIds) ? draft.selectedColorIds : [])
    .map((colorId) => {
      const normalizedColorId = sanitizeToken(colorId);
      const colorOption = availableColorOptionsById.get(normalizedColorId);

      if (!normalizedColorId || !colorOption) {
        return null;
      }

      return {
        colorId: normalizedColorId,
        label: colorOption.label,
        swatch: colorOption.swatch,
        gallery: [
          {
            photoId: `${normalizedColorId}-front`,
            label: "Vista frontal",
            view: "front",
            imageUrl: draft.galleryImageMap[createGallerySlotKey(normalizedColorId, "front")] ?? null
          },
          {
            photoId: `${normalizedColorId}-quarter`,
            label: "Vista tres cuartos",
            view: "quarter",
            imageUrl: draft.galleryImageMap[createGallerySlotKey(normalizedColorId, "quarter")] ?? null
          }
        ]
      };
    })
    .filter(Boolean);

  if (!sizes.length) {
    throw new Error("Define al menos una talla.");
  }

  if (!colorVariants.length) {
    throw new Error("Define al menos un color.");
  }

  const specifications = draft.specificationsText.trim().length
    ? parsePipeLines(draft.specificationsText, 2, "Especificaciones").map(([label, value]) => ({
        label,
        value
      }))
    : [];
  const inventoryEntries = colorVariants.flatMap((variant) =>
    sizes.flatMap((size) => {
      const slotKey = createInventorySlotKey(variant.colorId, size);
      const quantity = Number.parseInt(draft.inventoryBySlot?.[slotKey] ?? "", 10);

      if (!Number.isFinite(quantity) || quantity <= 0) {
        return [];
      }

      return [
        {
          colorId: variant.colorId,
          size,
          quantity
        }
      ];
    })
  );

  const payload = {
    name: draft.name.trim(),
    shortName: draft.shortName.trim(),
    categoryLabel: draft.categoryLabel,
    garmentType: draft.garmentType,
    priceCoins: Number.parseInt(draft.priceCoins, 10),
    overview: draft.overview.trim(),
    description: draft.description.trim(),
    materialAndCare: draft.materialAndCare.trim(),
    specifications,
    sizes,
    defaultSize: sizes.includes(draft.defaultSize.trim()) ? draft.defaultSize.trim() : sizes[0] ?? "",
    colorVariants,
    inventoryEntries,
    isPublished: Boolean(draft.isPublished)
  };

  if (mode === "create") {
    return {
      ...payload,
      itemId: sanitizeToken(draft.itemId)
    };
  }

  return payload;
}

function getSubmissionErrorMessage(error) {
  if (error instanceof Error) {
    const firstFieldMessage = Object.values(error.fieldErrors ?? {})
      .flat()
      .find((message) => typeof message === "string" && message.trim().length);

    return firstFieldMessage ?? error.message;
  }

  return "No se pudo guardar el articulo.";
}

function GalleryUploadField({ variant, view, imageUrl, pending, onFileSelect, onClear }) {
  const label = view === "front" ? "Vista frontal" : "Vista tres cuartos";

  return (
    <article className="merch-admin-gallery-slot">
      <div className="merch-admin-gallery-slot-head">
        <div>
          <p className="profile-control-kicker">{variant.label}</p>
          <p className="merch-admin-gallery-slot-title">{label}</p>
        </div>
        <span
          className="merch-swatch-dot merch-swatch-dot-inline"
          style={{ "--merch-swatch-color": variant.swatch }}
          aria-hidden="true"
        />
      </div>

      <div className="merch-admin-gallery-preview-shell">
        {imageUrl ? (
          <img className="merch-admin-gallery-preview-image" src={imageUrl} alt={`${variant.label} ${label}`} />
        ) : (
          <div className="merch-admin-gallery-placeholder">
            <span>{label}</span>
          </div>
        )}
      </div>

      <div className="action-row merch-admin-gallery-actions">
        <label className="button button-secondary merch-admin-upload-label">
          Subir imagen
          <input
            className="sr-only"
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            disabled={pending}
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              void onFileSelect(file);
              event.target.value = "";
            }}
          />
        </label>

        {imageUrl ? (
          <button className="button button-secondary" type="button" onClick={onClear} disabled={pending}>
            Quitar
          </button>
        ) : null}
      </div>
    </article>
  );
}

function ChoiceCheckboxChip({ checked, disabled = false, onChange, children }) {
  return (
    <label
      className={
        checked ? "merch-admin-choice-chip merch-admin-choice-chip-active" : "merch-admin-choice-chip"
      }
    >
      <input
        className="sr-only"
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
      />
      <span className="merch-admin-choice-chip-content">{children}</span>
    </label>
  );
}

export function MerchItemEditorForm({
  mode = "create",
  initialItem = null,
  pending = false,
  submitLabel = null,
  onCancel = null,
  onSubmit
}) {
  const [draft, setDraft] = useState(() => createMerchDraftFromItem(initialItem));
  const [submissionError, setSubmissionError] = useState("");
  const [galleryError, setGalleryError] = useState("");
  const availableSizeOptions = useMemo(() => buildAvailableSizeOptions(initialItem), [initialItem]);
  const sizeOptionOrder = useMemo(
    () => availableSizeOptions.map((option) => option.value),
    [availableSizeOptions]
  );
  const availableColorOptions = useMemo(() => buildAvailableColorOptions(initialItem), [initialItem]);
  const colorOptionOrder = useMemo(
    () => availableColorOptions.map((option) => option.colorId),
    [availableColorOptions]
  );
  const availableColorOptionsById = useMemo(
    () => new Map(availableColorOptions.map((option) => [option.colorId, option])),
    [availableColorOptions]
  );
  const selectedColorOptions = useMemo(
    () =>
      draft.selectedColorIds.map((colorId) => {
        const fallbackColorOption = {
          colorId,
          label: colorId,
          swatch: "#7d7a6a"
        };

        return availableColorOptionsById.get(colorId) ?? fallbackColorOption;
      }),
    [availableColorOptionsById, draft.selectedColorIds]
  );
  const shouldGroupStockByColor = selectedColorOptions.length > 1;

  const previewItem = useMemo(() => {
    const previewVariants = selectedColorOptions.map((colorOption) => ({
      colorId: colorOption.colorId,
      label: colorOption.label,
      swatch: colorOption.swatch,
      gallery: [
        {
          photoId: `${colorOption.colorId}-front`,
          label: "Vista frontal",
          view: "front",
          imageUrl: draft.galleryImageMap[createGallerySlotKey(colorOption.colorId, "front")] ?? null
        },
        {
          photoId: `${colorOption.colorId}-quarter`,
          label: "Vista tres cuartos",
          view: "quarter",
          imageUrl: draft.galleryImageMap[createGallerySlotKey(colorOption.colorId, "quarter")] ?? null
        }
      ]
    }));

    return {
      name: draft.name.trim() || "Articulo sin nombre",
      categoryLabel: draft.categoryLabel,
      garmentType: draft.garmentType,
      priceCoins: Number.parseInt(draft.priceCoins, 10) || 0,
      overview:
        draft.overview.trim() ||
        "Completa el resumen para ver como se presentara la prenda en el panel.",
      artwork: inferMerchArtwork(draft.garmentType),
      colorVariants: previewVariants
    };
  }, [
    draft.categoryLabel,
    draft.garmentType,
    draft.galleryImageMap,
    draft.name,
    draft.overview,
    draft.priceCoins,
    selectedColorOptions
  ]);

  const previewVariant = previewItem.colorVariants[0] ?? null;
  const previewPhoto = previewVariant?.gallery?.[0] ?? null;

  useEffect(() => {
    setDraft(createMerchDraftFromItem(initialItem));
    setSubmissionError("");
    setGalleryError("");
  }, [initialItem]);

  function updateDraft(fieldName, value) {
    setDraft((currentDraft) => ({
      ...currentDraft,
        [fieldName]: value
      }));
  }

  function handleSizeToggle(size) {
    setDraft((currentDraft) => {
      const isSelected = currentDraft.selectedSizes.includes(size);
      const nextSelectedSizes = isSelected
        ? currentDraft.selectedSizes.filter((currentSize) => currentSize !== size)
        : orderSelectedValues([...currentDraft.selectedSizes, size], sizeOptionOrder);

      return {
        ...currentDraft,
        selectedSizes: nextSelectedSizes,
        defaultSize: nextSelectedSizes.includes(currentDraft.defaultSize)
          ? currentDraft.defaultSize
          : nextSelectedSizes[0] ?? "",
        inventoryBySlot: pruneInventoryBySelection(
          currentDraft.inventoryBySlot,
          currentDraft.selectedColorIds,
          nextSelectedSizes
        )
      };
    });
  }

  function handleColorToggle(colorId) {
    setDraft((currentDraft) => {
      const isSelected = currentDraft.selectedColorIds.includes(colorId);
      const nextSelectedColorIds = isSelected
        ? currentDraft.selectedColorIds.filter((currentColorId) => currentColorId !== colorId)
        : orderSelectedValues([...currentDraft.selectedColorIds, colorId], colorOptionOrder);

      return {
        ...currentDraft,
        selectedColorIds: nextSelectedColorIds,
        inventoryBySlot: pruneInventoryBySelection(
          currentDraft.inventoryBySlot,
          nextSelectedColorIds,
          currentDraft.selectedSizes
        )
      };
    });
  }

  function updateInventoryQuantity(colorId, size, nextValue) {
    const sanitizedValue = String(nextValue ?? "").replace(/[^\d]/g, "");
    const slotKey = createInventorySlotKey(colorId, size);

    setDraft((currentDraft) => {
      const nextInventoryBySlot = {
        ...currentDraft.inventoryBySlot
      };

      if (sanitizedValue.length) {
        nextInventoryBySlot[slotKey] = sanitizedValue;
      } else {
        delete nextInventoryBySlot[slotKey];
      }

      return {
        ...currentDraft,
        inventoryBySlot: nextInventoryBySlot
      };
    });
  }

  function updateGalleryImage(colorId, view, imageUrl) {
    const slotKey = createGallerySlotKey(colorId, view);

    setDraft((currentDraft) => {
      const nextGalleryImageMap = {
        ...currentDraft.galleryImageMap
      };

      if (imageUrl) {
        nextGalleryImageMap[slotKey] = imageUrl;
      } else {
        delete nextGalleryImageMap[slotKey];
      }

      return {
        ...currentDraft,
        galleryImageMap: nextGalleryImageMap
      };
    });
  }

  async function handleGalleryFileSelect(colorId, view, file) {
    const validationMessage = validateMerchGalleryImageFile(file);

    if (validationMessage) {
      setGalleryError(validationMessage);
      return;
    }

    try {
      const dataUrl = await createMerchGalleryImageDataUrl(file);
      updateGalleryImage(colorId, view, dataUrl);
      setGalleryError("");
    } catch (error) {
      setGalleryError(
        error instanceof Error ? error.message : "No se pudo preparar la imagen de la prenda."
      );
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmissionError("");

    try {
      const payload = buildPayloadFromDraft(draft, mode, availableColorOptionsById);
      await onSubmit(payload);

      if (mode === "create") {
        setDraft(createEmptyMerchDraft());
      }
    } catch (error) {
      setSubmissionError(getSubmissionErrorMessage(error));
    }
  }

  const stockEditorEmptyState = !draft.selectedSizes.length
    ? {
        title: "Selecciona al menos una talla",
        copy: "En cuanto marques las tallas, te mostraremos un input numerico para el stock de cada una."
      }
    : !selectedColorOptions.length
      ? {
          title: "Selecciona al menos un color",
          copy: "Marca un color para poder asignar el stock real de la prenda."
        }
      : null;

  const effectiveSubmitLabel =
    submitLabel ?? (mode === "edit" ? "Guardar cambios" : "Crear articulo");

  return (
    <form className="merch-admin-form" onSubmit={handleSubmit} noValidate>
      <div className="merch-admin-editor-layout">
        <div className="merch-admin-editor-main">
          <section className="event-studio-section merch-admin-panel">
            <div className="card-topline">
              <div>
                <p className="eyebrow">Ficha</p>
                <h3>Identidad del articulo</h3>
              </div>
              <span className={draft.isPublished ? "tag" : "tag tag-muted"}>
                {draft.isPublished ? "Publicado" : "Borrador"}
              </span>
            </div>

            <p className="event-studio-section-copy">
              Define la rama, el tipo de prenda y el valor en coins. Todo lo demas se construye sobre esto.
            </p>

            <div className="merch-admin-form-grid">
              {mode === "create" ? (
                <div className="field-group">
                  <label className="field-label" htmlFor="merch-item-id">
                    Identificador
                  </label>
                  <div className="field-shell">
                    <input
                      id="merch-item-id"
                      className="field-input field-input-plain"
                      value={draft.itemId}
                      onChange={(event) => updateDraft("itemId", event.target.value)}
                      placeholder="sudadera-grupo-horizonte"
                    />
                  </div>
                </div>
              ) : null}

              <div className="field-group">
                <label className="field-label" htmlFor="merch-name">
                  Nombre completo
                </label>
                <div className="field-shell">
                  <input
                    id="merch-name"
                    className="field-input field-input-plain"
                    value={draft.name}
                    onChange={(event) => updateDraft("name", event.target.value)}
                    placeholder="Sudadera del Grupo Horizonte"
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="merch-short-name">
                  Nombre corto
                </label>
                <div className="field-shell">
                  <input
                    id="merch-short-name"
                    className="field-input field-input-plain"
                    value={draft.shortName}
                    onChange={(event) => updateDraft("shortName", event.target.value)}
                    placeholder="Sudadera grupo"
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="merch-category">
                  Categoria
                </label>
                <div className="field-shell">
                  <select
                    id="merch-category"
                    className="field-input field-input-plain"
                    value={draft.categoryLabel}
                    onChange={(event) => updateDraft("categoryLabel", event.target.value)}
                  >
                    {MERCH_CATEGORY_OPTIONS.map((categoryLabel) => (
                      <option key={categoryLabel} value={categoryLabel}>
                        {formatMerchCategoryLabel(categoryLabel)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="merch-garment-type">
                  Tipo de prenda
                </label>
                <div className="field-shell">
                  <select
                    id="merch-garment-type"
                    className="field-input field-input-plain"
                    value={draft.garmentType}
                    onChange={(event) => updateDraft("garmentType", event.target.value)}
                  >
                    {MERCH_GARMENT_TYPE_OPTIONS.map((garmentType) => (
                      <option key={garmentType} value={garmentType}>
                        {formatMerchGarmentTypeLabel(garmentType)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="merch-price-coins">
                  Valor en coins
                </label>
                <div className="field-shell">
                  <input
                    id="merch-price-coins"
                    className="field-input field-input-plain"
                    type="number"
                    min="0"
                    value={draft.priceCoins}
                    onChange={(event) => updateDraft("priceCoins", event.target.value)}
                  />
                </div>
              </div>
            </div>

            <label className="checkbox-row checkbox-row-block merch-admin-checkbox">
              <input
                type="checkbox"
                checked={draft.isPublished}
                onChange={(event) => updateDraft("isPublished", event.target.checked)}
              />
              <span>Publicar el articulo nada mas guardarlo</span>
            </label>
          </section>

          <section className="event-studio-section merch-admin-panel">
            <div className="card-topline">
              <div>
                <p className="eyebrow">Contenido</p>
                <h3>Texto visible en tienda</h3>
              </div>
            </div>

            <div className="merch-admin-form-grid">
              <div className="field-group field-group-span-2">
                <label className="field-label" htmlFor="merch-overview">
                  Resumen corto
                </label>
                <div className="field-shell field-shell-textarea">
                  <textarea
                    id="merch-overview"
                    className="field-input field-input-plain field-textarea"
                    value={draft.overview}
                    onChange={(event) => updateDraft("overview", event.target.value)}
                    placeholder="Texto breve para el card del catalogo."
                  />
                </div>
              </div>

              <div className="field-group field-group-span-2">
                <label className="field-label" htmlFor="merch-description">
                  Descripcion
                </label>
                <div className="field-shell field-shell-textarea">
                  <textarea
                    id="merch-description"
                    className="field-input field-input-plain field-textarea"
                    value={draft.description}
                    onChange={(event) => updateDraft("description", event.target.value)}
                    placeholder="Texto principal del detalle."
                  />
                </div>
              </div>

              <div className="field-group field-group-span-2">
                <label className="field-label" htmlFor="merch-material-and-care">
                  Material y cuidado
                </label>
                <div className="field-shell field-shell-textarea">
                  <textarea
                    id="merch-material-and-care"
                    className="field-input field-input-plain field-textarea"
                    value={draft.materialAndCare}
                    onChange={(event) => updateDraft("materialAndCare", event.target.value)}
                    placeholder="Tejido, lavado y mantenimiento."
                  />
                </div>
              </div>

              <div className="field-group field-group-span-2">
                <label className="field-label" htmlFor="merch-specifications">
                  Especificaciones
                </label>
                <div className="field-shell field-shell-textarea">
                  <textarea
                    id="merch-specifications"
                    className="field-input field-input-plain field-textarea"
                    value={draft.specificationsText}
                    onChange={(event) => updateDraft("specificationsText", event.target.value)}
                    placeholder={"Uso | Reuniones y salidas\nTejido | Algodon con felpa"}
                  />
                </div>
                <p className="field-help">Una linea por dato: `etiqueta | valor`.</p>
              </div>
            </div>
          </section>

          <section className="event-studio-section merch-admin-panel">
            <div className="card-topline">
              <div>
                <p className="eyebrow">Catalogo</p>
                <h3>Tallas, colores y stock</h3>
              </div>
            </div>

            <div className="merch-admin-form-grid">
              <div className="field-group field-group-span-2">
                <span className="field-label" id="merch-sizes-label">
                  Tallas
                </span>
                <div className="merch-admin-choice-grid" role="group" aria-labelledby="merch-sizes-label">
                  {availableSizeOptions.map((sizeOption) => (
                    <ChoiceCheckboxChip
                      key={sizeOption.value}
                      checked={draft.selectedSizes.includes(sizeOption.value)}
                      disabled={pending}
                      onChange={() => handleSizeToggle(sizeOption.value)}
                    >
                      <span>{sizeOption.label}</span>
                    </ChoiceCheckboxChip>
                  ))}
                </div>
                <p className="field-help">Marca solo las tallas que realmente vas a ofrecer en esta prenda.</p>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="merch-default-size">
                  Talla por defecto
                </label>
                <div className="field-shell">
                  <select
                    id="merch-default-size"
                    className="field-input field-input-plain"
                    value={draft.defaultSize}
                    onChange={(event) => updateDraft("defaultSize", event.target.value)}
                  >
                    <option value="">Selecciona una talla</option>
                    {draft.selectedSizes.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field-group field-group-span-2">
                <span className="field-label" id="merch-colors-label">
                  Colores
                </span>
                <div className="merch-admin-choice-grid merch-admin-choice-grid-colors" role="group" aria-labelledby="merch-colors-label">
                  {availableColorOptions.map((colorOption) => (
                    <ChoiceCheckboxChip
                      key={colorOption.colorId}
                      checked={draft.selectedColorIds.includes(colorOption.colorId)}
                      disabled={pending}
                      onChange={() => handleColorToggle(colorOption.colorId)}
                    >
                      <span
                        className="merch-swatch-dot merch-swatch-dot-inline"
                        style={{ "--merch-swatch-color": colorOption.swatch }}
                        aria-hidden="true"
                      />
                      <span>{colorOption.label}</span>
                    </ChoiceCheckboxChip>
                  ))}
                </div>
                <p className="field-help">
                  Marca los colores reales de la prenda. Lo normal es activar uno solo, pero puedes marcar varios si
                  ese articulo existe de verdad en distintas variantes.
                </p>
              </div>

              <div className="field-group field-group-span-2">
                <span className="field-label">Stock por talla</span>
                {stockEditorEmptyState ? (
                  <div className="admin-empty-state merch-admin-stock-empty">
                    <p className="empty-state-title">{stockEditorEmptyState.title}</p>
                    <p className="empty-state-copy">{stockEditorEmptyState.copy}</p>
                  </div>
                ) : (
                  <div className="merch-admin-stock-panel">
                    {selectedColorOptions.map((colorOption) => (
                      <section key={colorOption.colorId} className="merch-admin-stock-group">
                        {shouldGroupStockByColor ? (
                          <div className="merch-admin-stock-group-head">
                            <span
                              className="merch-swatch-dot merch-swatch-dot-inline"
                              style={{ "--merch-swatch-color": colorOption.swatch }}
                              aria-hidden="true"
                            />
                            <strong>{colorOption.label}</strong>
                          </div>
                        ) : null}

                        <div className="merch-admin-stock-grid">
                          {draft.selectedSizes.map((size) => {
                            const slotKey = createInventorySlotKey(colorOption.colorId, size);

                            return (
                              <label key={slotKey} className="merch-admin-stock-row">
                                <span className="merch-admin-stock-label">{`Talla ${size}`}</span>
                                <input
                                  className="field-input field-input-plain merch-admin-stock-input"
                                  type="number"
                                  min="0"
                                  step="1"
                                  inputMode="numeric"
                                  value={draft.inventoryBySlot[slotKey] ?? ""}
                                  onChange={(event) =>
                                    updateInventoryQuantity(colorOption.colorId, size, event.target.value)
                                  }
                                  placeholder="0"
                                  disabled={pending}
                                />
                              </label>
                            );
                          })}
                        </div>
                      </section>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="event-studio-section merch-admin-panel">
            <div className="card-topline">
              <div>
                <p className="eyebrow">Imagenes</p>
                <h3>Galeria del articulo</h3>
              </div>
            </div>

            <p className="event-studio-section-copy">
              Sube fotos reales para cada color seleccionado. Normalmente solo necesitaras una galeria, pero si la
              prenda existe en varios colores tambien podras cargar sus referencias por separado.
            </p>

            <div className="merch-admin-gallery-grid">
              {selectedColorOptions.length ? (
                selectedColorOptions.flatMap((variant) =>
                  ["front", "quarter"].map((view) => {
                    const imageUrl = draft.galleryImageMap[createGallerySlotKey(variant.colorId, view)] ?? "";

                    return (
                      <GalleryUploadField
                        key={`${variant.colorId}-${view}`}
                        variant={variant}
                        view={view}
                        imageUrl={imageUrl}
                        pending={pending}
                        onFileSelect={(file) => handleGalleryFileSelect(variant.colorId, view, file)}
                        onClear={() => updateGalleryImage(variant.colorId, view, null)}
                      />
                    );
                  })
                )
              ) : (
                <div className="admin-empty-state merch-admin-gallery-empty">
                  <p className="empty-state-title">Primero marca al menos un color</p>
                  <p className="empty-state-copy">
                    En cuanto lo selecciones aqui, podras subir las imagenes reales del articulo.
                  </p>
                </div>
              )}
            </div>

            {galleryError ? <p className="field-error">{galleryError}</p> : null}
          </section>
        </div>

        <aside className="merch-admin-editor-aside">
          <section className="event-studio-section merch-admin-preview-card">
            <div className="card-topline">
              <div>
                <p className="eyebrow">Preview</p>
                <h3>Como se vera</h3>
              </div>
            </div>

            {previewVariant && previewPhoto ? (
              <div className="merch-admin-preview-media">
                <MerchProductFigure
                  item={previewItem}
                  variant={previewVariant}
                  photo={previewPhoto}
                  title={previewItem.name}
                />
              </div>
            ) : (
              <div className="merch-admin-preview-placeholder">
                <span>La previsualizacion aparecera al seleccionar al menos un color.</span>
              </div>
            )}

            <div className="merch-admin-preview-copy">
              <p className="profile-control-kicker">{formatMerchCategoryLabel(draft.categoryLabel)}</p>
              <h3>{previewItem.name}</h3>
              <p className="merch-admin-preview-body">{previewItem.overview}</p>
            </div>

            <dl className="merch-admin-preview-meta">
              <div>
                <dt>Tipo</dt>
                <dd>{formatMerchGarmentTypeLabel(draft.garmentType)}</dd>
              </div>
              <div>
                <dt>Coins</dt>
                <dd>{formatMerchCoins(previewItem.priceCoins)}</dd>
              </div>
              <div>
                <dt>Tallas</dt>
                <dd>{draft.selectedSizes.length ? draft.selectedSizes.join(", ") : "Pendientes"}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>

      {submissionError ? <p className="field-error">{submissionError}</p> : null}

      <div className="action-row event-editor-actions">
        {onCancel ? (
          <button className="button button-secondary" type="button" onClick={onCancel} disabled={pending}>
            Cancelar
          </button>
        ) : (
          <span className="event-editor-actions-spacer" aria-hidden="true" />
        )}

        <button className="button button-primary event-editor-submit" type="submit" disabled={pending}>
          {pending ? "Guardando articulo..." : effectiveSubmitLabel}
        </button>
      </div>
    </form>
  );
}
