/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/components/ProfileWishlistSection.jsx
 * Modulo principal: src/merch
 * Rol del fichero: Componente React reutilizable del dominio merch frontend. Encapsula la UI y la interaccion principal asociada a profile wishlist section.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/merch/hooks/useMerchWishlist.js
 * - apps/web/src/merch/utils/merchPresentation.js
 *
 * Puntos de entrada / bloques principales:
 * - ProfileWishlistSection()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link } from "react-router-dom";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";
import { useMerchWishlist } from "../hooks/useMerchWishlist.js";
import {
  formatMerchCategoryLabel,
  formatMerchCoins,
  formatMerchGarmentTypeLabel
} from "../utils/merchPresentation.js";

export function ProfileWishlistSection({ userId }) {
  const wishlist = useMerchWishlist(userId, Boolean(userId));
  const savedItems = wishlist.savedItems;

  return (
    <section className="profile-collection-section" aria-labelledby="profile-wishlist-title">
      <div className="profile-collection-head">
        <div>
          <p className="eyebrow">Tienda</p>
          <h2 id="profile-wishlist-title">Lista de deseos</h2>
        </div>
        <Link className="button button-secondary" to="/tienda">
          Abrir tienda
        </Link>
      </div>

      {wishlist.isLoading ? (
        <div className="admin-empty-state">
          <p className="empty-state-title">Cargando deseos</p>
          <p className="empty-state-copy">Estamos reuniendo tus prendas guardadas.</p>
        </div>
      ) : wishlist.isError ? (
        <StatusNotice tone="warning">
          No se pudo recuperar tu lista de deseos en este momento.
        </StatusNotice>
      ) : savedItems.length ? (
        <div className="merch-profile-wishlist-stack">
          <div className="merch-profile-tag-cloud" aria-label="Articulos guardados">
            {savedItems.map((item) => (
              <Link key={item.itemId} className="merch-profile-tag" to={`/tienda/${item.itemId}`}>
                <span
                  className="merch-swatch-dot merch-swatch-dot-inline"
                  style={{ "--merch-swatch-color": item.colorVariants[0].swatch }}
                  aria-hidden="true"
                />
                <span>{item.shortName}</span>
              </Link>
            ))}
          </div>

          <div className="merch-profile-preview-grid" aria-label="Vista rapida de deseos">
            {savedItems.slice(0, 3).map((item) => (
              <Link key={item.itemId} className="merch-profile-preview-card" to={`/tienda/${item.itemId}`}>
                <p className="profile-control-kicker">{formatMerchCategoryLabel(item.categoryLabel)}</p>
                <h3 className="merch-profile-preview-title">{item.name}</h3>
                <p className="merch-profile-preview-copy">{item.overview}</p>
                <div className="merch-profile-preview-footer">
                  <span className="merch-price">{formatMerchCoins(item.priceCoins)}</span>
                  <span className="amount-chip">{formatMerchGarmentTypeLabel(item.garmentType)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="admin-empty-state">
          <p className="empty-state-title">Todavia no has guardado prendas</p>
          <p className="empty-state-copy">
            Usa Guardar en la tienda para montar tu lista y volver a ella desde aqui.
          </p>
        </div>
      )}
    </section>
  );
}
