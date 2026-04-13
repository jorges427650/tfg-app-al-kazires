/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/pages/MerchItemDetailPage.jsx
 * Modulo principal: src/merch
 * Rol del fichero: Pantalla React del dominio merch frontend. Presenta la ruta o vista operativa asociada a merch item detail page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/merch/merchModel.js
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePageMetadata.js
 * - apps/web/src/merch/merchCatalog.js
 * - apps/web/src/merch/components/MerchProductCard.jsx
 * - apps/web/src/merch/components/MerchProductFigure.jsx
 * - apps/web/src/merch/components/MerchWishlistButton.jsx
 *
 * Puntos de entrada / bloques principales:
 * - MerchItemDetailPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getMerchAvailableSizes,
  getMerchInventoryQuantity
} from "../../../domain/merch/merchModel.js";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";
import { usePageMetadata } from "../../shared/hooks/usePageMetadata.js";
import { getMerchColorVariant, getMerchGalleryPhoto } from "../merchCatalog.js";
import { MerchProductCard } from "../components/MerchProductCard.jsx";
import { MerchProductFigure } from "../components/MerchProductFigure.jsx";
import { MerchWishlistButton } from "../components/MerchWishlistButton.jsx";
import { useMerchCatalogQuery } from "../hooks/useMerchCatalogQuery.js";
import { useMerchItemDetailQuery } from "../hooks/useMerchItemDetailQuery.js";
import { useMerchWishlist } from "../hooks/useMerchWishlist.js";
import {
  formatMerchCategoryLabel,
  formatMerchCoins,
  formatMerchGarmentTypeLabel,
  hasMerchMultipleColors
} from "../utils/merchPresentation.js";

function ChevronGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.5 14.5 12 9 17.5" />
    </svg>
  );
}

function findFirstAvailableSize(item, colorId) {
  return getMerchAvailableSizes(item, colorId)[0] ?? item?.defaultSize ?? item?.sizes?.[0] ?? "";
}

export function MerchItemDetailPage() {
  const { itemId } = useParams();
  const { session } = useAuth();
  const itemQuery = useMerchItemDetailQuery(itemId);
  const merchQuery = useMerchCatalogQuery();
  const wishlist = useMerchWishlist(session?.userId, Boolean(session));
  const item = itemQuery.data ?? null;
  const [activeColorId, setActiveColorId] = useState("");
  const [activePhotoId, setActivePhotoId] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectionFeedback, setSelectionFeedback] = useState(null);
  const showColorSelector = hasMerchMultipleColors(item);
  const activeVariant = getMerchColorVariant(item, activeColorId);
  const activePhoto = getMerchGalleryPhoto(item, activeColorId, activePhotoId);

  const relatedItems = useMemo(() => {
    const catalogItems = merchQuery.data ?? [];

    return catalogItems
      .filter((catalogItem) => catalogItem.itemId !== item?.itemId)
      .sort((leftItem, rightItem) => {
        const leftScore =
          Number(leftItem.categoryLabel === item?.categoryLabel) +
          Number(leftItem.garmentType === item?.garmentType);
        const rightScore =
          Number(rightItem.categoryLabel === item?.categoryLabel) +
          Number(rightItem.garmentType === item?.garmentType);

        return rightScore - leftScore;
      })
      .slice(0, 3);
  }, [item?.categoryLabel, item?.garmentType, item?.itemId, merchQuery.data]);

  const selectedStock =
    item && activeColorId && selectedSize
      ? getMerchInventoryQuantity(item.inventoryEntries, activeColorId, selectedSize)
      : 0;

  useEffect(() => {
    if (!item) {
      return;
    }

    const nextColorId = item.colorVariants[0]?.colorId ?? "";
    const nextSize = findFirstAvailableSize(item, nextColorId);

    setActiveColorId(nextColorId);
    setActivePhotoId(item.colorVariants[0]?.gallery?.[0]?.photoId ?? "");
    setSelectedSize(nextSize);
    setSelectionFeedback(null);
  }, [item]);

  useEffect(() => {
    if (!activeVariant) {
      return;
    }

    setActivePhotoId(activeVariant.gallery?.[0]?.photoId ?? "");
  }, [activeVariant]);

  useEffect(() => {
    if (!item || !activeColorId) {
      return;
    }

    const availableSizes = getMerchAvailableSizes(item, activeColorId);

    if (!availableSizes.includes(selectedSize)) {
      setSelectedSize(availableSizes[0] ?? item.defaultSize ?? item.sizes[0] ?? "");
    }
  }, [activeColorId, item, selectedSize]);

  usePageMetadata({
    title: item ? item.name : "Detalle de tienda",
    description: item?.overview ?? "Ficha de articulo de la tienda interna."
  });

  if (itemQuery.isLoading) {
    return (
      <section className="app-section-screen" aria-labelledby="merch-detail-loading-title">
        <header className="app-section-header">
          <div>
            <p className="eyebrow">Tienda</p>
            <h1 id="merch-detail-loading-title">Preparando la ficha del articulo</h1>
            <p className="app-section-copy">Estamos cargando imagenes, tallas y stock disponible.</p>
          </div>
        </header>
      </section>
    );
  }

  if (itemQuery.isError || !item || !activeVariant || !activePhoto) {
    return (
      <section className="app-section-screen" aria-labelledby="merch-detail-missing-title">
        <header className="app-section-header">
          <div>
            <p className="eyebrow">Tienda</p>
            <h1 id="merch-detail-missing-title">No hemos encontrado ese articulo</h1>
            <p className="app-section-copy">
              La ficha que buscas no existe, no esta publicada o ya no forma parte del catalogo actual.
            </p>
          </div>
        </header>

        <article className="app-section-card">
          <div className="action-row">
            <Link className="button button-secondary" to="/tienda">
              Volver a tienda
            </Link>
          </div>
        </article>
      </section>
    );
  }

  return (
    <section className="merch-detail-screen" aria-labelledby="merch-detail-title">
      <div className="merch-detail-topbar">
        <Link className="merch-detail-backlink" to="/tienda">
          <span className="merch-detail-backlink-icon" aria-hidden="true">
            <ChevronGlyph />
          </span>
          Volver a tienda
        </Link>

        <div className="merch-detail-chip-row">
          <span className="amount-chip">{formatMerchCategoryLabel(item.categoryLabel)}</span>
          <span className="amount-chip">{formatMerchGarmentTypeLabel(item.garmentType)}</span>
        </div>
      </div>

      <div className="merch-detail-layout">
        <div className="merch-detail-gallery-column">
          <header className="merch-detail-heading">
            <div>
              <p className="eyebrow">Detalle de articulo</p>
              <h1 id="merch-detail-title">{item.name}</h1>
              <p className="merch-detail-intro-copy">{item.overview}</p>
            </div>

            <MerchWishlistButton
              isSaved={wishlist.isSaved(item.itemId)}
              pending={wishlist.isTogglePending}
              onToggle={() => wishlist.toggleWishlist(item.itemId)}
            />
          </header>

          <div className="merch-detail-hero-figure-shell">
            <MerchProductFigure item={item} variant={activeVariant} photo={activePhoto} title={item.name} />
          </div>

          <div className="merch-detail-color-row">
            <p className="merch-detail-color-name">
              {showColorSelector ? activeVariant.label : "Galeria del articulo"}
            </p>
            <div className="merch-detail-thumbnail-row" aria-label="Galeria de producto">
              {activeVariant.gallery.map((photo) => (
                <button
                  key={photo.photoId}
                  type="button"
                  className={
                    activePhoto.photoId === photo.photoId
                      ? "merch-detail-thumb merch-detail-thumb-active"
                      : "merch-detail-thumb"
                  }
                  onClick={() => setActivePhotoId(photo.photoId)}
                >
                  <MerchProductFigure
                    item={item}
                    variant={activeVariant}
                    photo={photo}
                    className="merch-detail-thumb-figure"
                    title={`${item.name} ${photo.label}`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="merch-detail-buy-panel">
          <div className="merch-detail-summary">
            <p className="merch-price merch-price-large">{formatMerchCoins(item.priceCoins)}</p>
            <p className="merch-detail-summary-copy">{item.description}</p>
            <p className="merch-detail-stock-copy">
              {selectedStock > 0
                ? `Quedan ${selectedStock} unidad${selectedStock === 1 ? "" : "es"} en talla ${selectedSize}.`
                : "Sin stock disponible en la seleccion actual."}
            </p>
          </div>

          {showColorSelector ? (
            <section className="merch-selector-group" aria-labelledby="merch-color-title">
              <div className="merch-selector-head">
                <h2 id="merch-color-title">Color</h2>
              </div>
              <div className="merch-color-pill-row">
                {item.colorVariants.map((variant) => (
                  <button
                    key={variant.colorId}
                    type="button"
                    className={
                      activeColorId === variant.colorId
                        ? "merch-color-pill merch-color-pill-active"
                        : "merch-color-pill"
                    }
                    onClick={() => setActiveColorId(variant.colorId)}
                  >
                    <span
                      className="merch-swatch-dot merch-swatch-dot-inline"
                      style={{ "--merch-swatch-color": variant.swatch }}
                      aria-hidden="true"
                    />
                    <span>{variant.label}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          <section className="merch-selector-group" aria-labelledby="merch-size-title">
            <div className="merch-selector-head">
              <h2 id="merch-size-title">Talla</h2>
            </div>
            <div className="merch-size-grid merch-size-grid-compact">
              {item.sizes.map((size) => {
                const availableUnits = getMerchInventoryQuantity(item.inventoryEntries, activeColorId, size);
                const disabled = availableUnits <= 0;

                return (
                  <button
                    key={size}
                    type="button"
                    className={selectedSize === size ? "merch-size-pill merch-size-pill-active" : "merch-size-pill"}
                    onClick={() => setSelectedSize(size)}
                    disabled={disabled}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </section>

          <button
            className="merch-primary-cta"
            type="button"
            onClick={() =>
              setSelectionFeedback(
                selectedStock > 0
                  ? {
                      tone: "success",
                      message: showColorSelector
                        ? `Seleccion preparada para canje: ${activeVariant.label}, talla ${selectedSize}.`
                        : `Seleccion preparada para canje en talla ${selectedSize}.`
                    }
                  : {
                      tone: "warning",
                      message: "Esa talla no tiene stock ahora mismo. Prueba otra combinacion."
                    }
              )
            }
            disabled={selectedStock <= 0}
          >
            {selectedStock > 0 ? "Preparar canje" : "Sin stock disponible"}
          </button>

          {selectionFeedback ? (
            <StatusNotice tone={selectionFeedback.tone}>{selectionFeedback.message}</StatusNotice>
          ) : null}

          {item.specifications.length ? (
            <details className="merch-accordion" open>
              <summary className="merch-accordion-summary">Especificaciones</summary>
              <dl className="merch-detail-spec-grid">
                {item.specifications.map((specification) => (
                  <div key={specification.label}>
                    <dt>{specification.label}</dt>
                    <dd>{specification.value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ) : null}

          {item.materialAndCare ? (
            <details className="merch-accordion">
              <summary className="merch-accordion-summary">Material y cuidado</summary>
              <p className="app-section-copy merch-accordion-copy">{item.materialAndCare}</p>
            </details>
          ) : null}
        </aside>
      </div>

      <section className="merch-related-section" aria-labelledby="merch-related-title">
        <div className="profile-collection-head">
          <div>
            <p className="eyebrow">Tienda</p>
            <h2 id="merch-related-title">Tambien te puede interesar</h2>
          </div>
        </div>

        <div className="merch-grid">
          {relatedItems.map((relatedItem) => (
            <MerchProductCard
              key={relatedItem.itemId}
              item={relatedItem}
              isSaved={wishlist.isSaved(relatedItem.itemId)}
              wishlistPending={wishlist.isTogglePending}
              onToggleWishlist={() => wishlist.toggleWishlist(relatedItem.itemId)}
            />
          ))}
        </div>
      </section>
    </section>
  );
}
