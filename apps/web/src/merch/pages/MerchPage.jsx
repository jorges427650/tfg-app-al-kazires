/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/pages/MerchPage.jsx
 * Modulo principal: src/merch
 * Rol del fichero: Pantalla React del dominio merch frontend. Presenta la ruta o vista operativa asociada a merch page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePageMetadata.js
 * - apps/web/src/merch/components/MerchProductCard.jsx
 * - apps/web/src/merch/hooks/useMerchCatalogQuery.js
 * - apps/web/src/merch/hooks/useMerchWishlist.js
 * - apps/web/src/merch/utils/merchPresentation.js
 *
 * Puntos de entrada / bloques principales:
 * - MerchPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useDeferredValue, useMemo, useState } from "react";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";
import { usePageMetadata } from "../../shared/hooks/usePageMetadata.js";
import { MerchProductCard } from "../components/MerchProductCard.jsx";
import { useMerchCatalogQuery } from "../hooks/useMerchCatalogQuery.js";
import { useMerchWishlist } from "../hooks/useMerchWishlist.js";
import {
  formatMerchCategoryLabel,
  formatMerchGarmentTypeLabel,
  hasMerchSizeStock,
  matchesMerchSearch
} from "../utils/merchPresentation.js";

const ALL_FILTER_VALUE = "all";

function countItemsByFilter(items, predicate) {
  return items.filter(predicate).length;
}

export function MerchPage() {
  const { session } = useAuth();
  const merchQuery = useMerchCatalogQuery();
  const wishlist = useMerchWishlist(session?.userId, Boolean(session));
  const [searchValue, setSearchValue] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL_FILTER_VALUE);
  const [selectedGarmentType, setSelectedGarmentType] = useState(ALL_FILTER_VALUE);
  const [selectedSize, setSelectedSize] = useState(ALL_FILTER_VALUE);
  const deferredSearchValue = useDeferredValue(searchValue);
  const items = merchQuery.data ?? [];

  const categoryOptions = useMemo(
    () => [...new Set(items.map((item) => item.categoryLabel))].sort(),
    [items]
  );
  const garmentTypeOptions = useMemo(
    () => [...new Set(items.map((item) => item.garmentType))].sort(),
    [items]
  );
  const sizeOptions = useMemo(
    () => [...new Set(items.flatMap((item) => item.sizes))].sort((left, right) => left.localeCompare(right, "es")),
    [items]
  );

  const visibleItems = useMemo(
    () =>
      items.filter((item) => {
        if (selectedCategory !== ALL_FILTER_VALUE && item.categoryLabel !== selectedCategory) {
          return false;
        }

        if (selectedGarmentType !== ALL_FILTER_VALUE && item.garmentType !== selectedGarmentType) {
          return false;
        }

        if (selectedSize !== ALL_FILTER_VALUE && !hasMerchSizeStock(item, selectedSize)) {
          return false;
        }

        return matchesMerchSearch(item, deferredSearchValue);
      }),
    [deferredSearchValue, items, selectedCategory, selectedGarmentType, selectedSize]
  );

  const totalCategoryCount = categoryOptions.length;
  const totalGarmentTypeCount = garmentTypeOptions.length;
  const totalSavedItems = wishlist.savedItems.length;

  usePageMetadata({
    title: "Tienda",
    description:
      "Catalogo interno del grupo con coins, wishlist persistida, imagenes por prenda y stock por talla."
  });

  return (
    <section className="merch-screen" aria-labelledby="merch-page-title">
      <header className="merch-hero">
        <div className="merch-hero-copy">
          <p className="eyebrow">Tienda</p>
          <h1 id="merch-page-title">Canje interno del grupo</h1>
          <p className="app-section-copy">
            Todo sale del mismo dominio interno de la app: prendas, tallas, wishlist y stock real.
          </p>
        </div>

        <div className="merch-hero-stats" aria-label="Resumen de la tienda">
          <article className="merch-stat-card">
            <p className="profile-control-kicker">Catalogo</p>
            <p className="merch-stat-value">{items.length}</p>
            <p className="merch-stat-copy">Articulos visibles ahora mismo.</p>
          </article>

          <article className="merch-stat-card">
            <p className="profile-control-kicker">Categorias</p>
            <p className="merch-stat-value">{totalCategoryCount}</p>
            <p className="merch-stat-copy">Ramas y grupos activos en tienda.</p>
          </article>

          <article className="merch-stat-card">
            <p className="profile-control-kicker">Deseos</p>
            <p className="merch-stat-value">{totalSavedItems}</p>
            <p className="merch-stat-copy">Articulos guardados desde tu perfil.</p>
          </article>
        </div>
      </header>

      <section className="merch-filter-toolbar" aria-label="Filtros de tienda">
        <label className="merch-search-shell">
          <span className="sr-only">Buscar en la tienda</span>
          <input
            className="field-input field-input-plain merch-search-input"
            type="search"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Buscar por prenda o descripcion"
          />
        </label>

        <div className="merch-filter-select-grid">
          <label className="field-group">
            <span className="field-label">Categoria</span>
            <div className="field-shell">
              <select
                className="field-input field-input-plain"
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
              >
                <option value={ALL_FILTER_VALUE}>
                  Todas ({countItemsByFilter(items, () => true)})
                </option>
                {categoryOptions.map((categoryLabel) => (
                  <option key={categoryLabel} value={categoryLabel}>
                    {formatMerchCategoryLabel(categoryLabel)} (
                    {countItemsByFilter(items, (item) => item.categoryLabel === categoryLabel)})
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="field-group">
            <span className="field-label">Tipo</span>
            <div className="field-shell">
              <select
                className="field-input field-input-plain"
                value={selectedGarmentType}
                onChange={(event) => setSelectedGarmentType(event.target.value)}
              >
                <option value={ALL_FILTER_VALUE}>
                  Todos ({countItemsByFilter(items, () => true)})
                </option>
                {garmentTypeOptions.map((garmentType) => (
                  <option key={garmentType} value={garmentType}>
                    {formatMerchGarmentTypeLabel(garmentType)} (
                    {countItemsByFilter(items, (item) => item.garmentType === garmentType)})
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="field-group">
            <span className="field-label">Talla con stock</span>
            <div className="field-shell">
              <select
                className="field-input field-input-plain"
                value={selectedSize}
                onChange={(event) => setSelectedSize(event.target.value)}
              >
                <option value={ALL_FILTER_VALUE}>Todas</option>
                {sizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <article className="merch-filter-summary-card">
            <p className="profile-control-kicker">Tipos activos</p>
            <p className="merch-filter-summary-value">{totalGarmentTypeCount}</p>
            <p className="profile-control-copy">
              El filtro de talla solo muestra articulos con disponibilidad real.
            </p>
          </article>
        </div>
      </section>

      {merchQuery.isError ? (
        <StatusNotice tone="warning">
          No se pudo cargar la tienda en este momento. Intentalo de nuevo en unos segundos.
        </StatusNotice>
      ) : null}

      {!merchQuery.isLoading && !visibleItems.length ? (
        <StatusNotice tone="info">
          No hay articulos que coincidan con los filtros actuales. Prueba otra categoria, tipo o talla.
        </StatusNotice>
      ) : null}

      {merchQuery.isLoading ? (
        <div className="admin-empty-state">
          <p className="empty-state-title">Cargando catalogo</p>
          <p className="empty-state-copy">Estamos preparando prendas, tallas y wishlist visible.</p>
        </div>
      ) : (
        <section className="merch-grid" aria-label="Catalogo de tienda">
          {visibleItems.map((item) => (
            <MerchProductCard
              key={item.itemId}
              item={item}
              isSaved={wishlist.isSaved(item.itemId)}
              wishlistPending={wishlist.isTogglePending}
              onToggleWishlist={() => wishlist.toggleWishlist(item.itemId)}
            />
          ))}
        </section>
      )}
    </section>
  );
}
