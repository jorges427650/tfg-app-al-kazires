/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/components/MerchProductCard.jsx
 * Modulo principal: src/merch
 * Rol del fichero: Componente React reutilizable del dominio merch frontend. Encapsula la UI y la interaccion principal asociada a merch product card.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/merch/components/MerchProductFigure.jsx
 * - apps/web/src/merch/components/MerchWishlistButton.jsx
 * - apps/web/src/merch/utils/merchPresentation.js
 *
 * Puntos de entrada / bloques principales:
 * - MerchProductCard()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link } from "react-router-dom";
import { MerchProductFigure } from "./MerchProductFigure.jsx";
import { MerchWishlistButton } from "./MerchWishlistButton.jsx";
import {
  formatMerchCategoryLabel,
  formatMerchCoins,
  formatMerchGarmentTypeLabel,
  hasMerchMultipleColors,
  getMerchPrimaryPhoto,
  getMerchPrimaryVariant,
  getMerchSizeAvailabilityLabel,
  getMerchStockLabel,
  getMerchStockTone
} from "../utils/merchPresentation.js";

export function MerchProductCard({ item, isSaved, onToggleWishlist, wishlistPending = false }) {
  const primaryVariant = getMerchPrimaryVariant(item);
  const primaryPhoto = getMerchPrimaryPhoto(item);
  const stockTone = getMerchStockTone(item);
  const stockLabel = getMerchStockLabel(item);
  const showColorSwatches = hasMerchMultipleColors(item);
  const stockBadgeClass =
    stockTone === "primary"
      ? "merch-badge merch-badge-primary"
      : stockTone === "warning"
        ? "merch-badge merch-badge-warning"
        : "merch-badge merch-badge-muted";

  return (
    <article className="merch-card">
      <div className="merch-card-media-shell">
        <Link className="merch-card-media-link" to={`/tienda/${item.itemId}`} aria-label={`Abrir ${item.name}`}>
          <MerchProductFigure
            item={item}
            variant={primaryVariant}
            photo={primaryPhoto}
            className="merch-card-figure"
            title={item.name}
          />
        </Link>

        <div className="merch-card-floating-topbar">
          <div className="merch-card-badge-row">
            <span className={stockBadgeClass}>{stockLabel}</span>
          </div>

          <MerchWishlistButton
            compact
            isSaved={isSaved}
            pending={wishlistPending}
            onToggle={onToggleWishlist}
          />
        </div>
      </div>

      <div className="merch-card-body">
        <div className="merch-card-meta-row">
          <p className="merch-card-kicker">{formatMerchCategoryLabel(item.categoryLabel)}</p>
          <span className="amount-chip merch-card-type-chip">
            {formatMerchGarmentTypeLabel(item.garmentType)}
          </span>
        </div>

        <h2 className="merch-card-title">
          <Link to={`/tienda/${item.itemId}`}>{item.name}</Link>
        </h2>

        <p className="merch-card-copy">{item.overview}</p>

        <div className="merch-card-footer">
          <div>
            <p className="merch-price">{formatMerchCoins(item.priceCoins)}</p>
            <p className="merch-price-note">
              {item.inStock
                ? `${item.totalStock} unidades disponibles`
                : `${getMerchSizeAvailabilityLabel(item)} en catalogo`}
            </p>
          </div>

          {showColorSwatches ? (
            <div className="merch-swatch-row" aria-label="Colores disponibles">
              {item.colorVariants.map((variant) => (
                <span
                  key={variant.colorId}
                  className="merch-swatch-dot"
                  style={{ "--merch-swatch-color": variant.swatch }}
                  title={variant.label}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
