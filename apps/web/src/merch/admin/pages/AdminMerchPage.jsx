/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/merch/admin/pages/AdminMerchPage.jsx
 * Modulo principal: src/merch/admin
 * Rol del fichero: Pantalla React del dominio merch frontend. Presenta la ruta o vista operativa asociada a admin merch page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/components/Glyphs.jsx
 * - apps/web/src/merch/components/MerchProductFigure.jsx
 * - apps/web/src/merch/hooks/useDeleteMerchItemMutation.js
 * - apps/web/src/merch/hooks/useMerchCatalogQuery.js
 * - apps/web/src/merch/utils/merchPresentation.js
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePagedCollection.js
 * - apps/web/src/shared/hooks/usePageMetadata.js
 *
 * Puntos de entrada / bloques principales:
 * - AdminMerchPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  EditGlyph,
  PlusGlyph,
  RefreshGlyph,
  SearchGlyph,
  TrashGlyph
} from "../../../shared/components/Glyphs.jsx";
import { MerchProductFigure } from "../../components/MerchProductFigure.jsx";
import { useDeleteMerchItemMutation } from "../../hooks/useDeleteMerchItemMutation.js";
import { useMerchCatalogQuery } from "../../hooks/useMerchCatalogQuery.js";
import {
  formatMerchCategoryLabel,
  formatMerchCoins,
  formatMerchGarmentTypeLabel,
  getMerchPrimaryPhoto,
  getMerchPrimaryVariant,
  getMerchSizeAvailabilityLabel,
  getMerchStockLabel,
  getMerchStockTone,
  matchesMerchSearch
} from "../../utils/merchPresentation.js";
import { StatusNotice } from "../../../shared/components/StatusNotice.jsx";
import { usePagedCollection } from "../../../shared/hooks/usePagedCollection.js";
import { usePageMetadata } from "../../../shared/hooks/usePageMetadata.js";
import { useStatusFeedback } from "../../../shared/hooks/useStatusFeedback.js";
import { downloadCsv } from "../../../shared/utils/csv.js";

const ALL_FILTER_VALUE = "all";
const ROWS_PER_PAGE_OPTIONS = [10, 25, 50];

function compareText(leftValue, rightValue) {
  return String(leftValue ?? "").localeCompare(String(rightValue ?? ""), "es", {
    sensitivity: "base"
  });
}

function getMerchStatusRank(item) {
  if (!item?.inStock) {
    return 1;
  }

  if (item?.lowStock) {
    return 2;
  }

  if (!item?.isPublished) {
    return 3;
  }

  return 4;
}

function getMerchStatusBadgeClassName(item) {
  const tone = getMerchStockTone(item);

  if (tone === "warning") {
    return "merch-badge merch-badge-warning";
  }

  if (tone === "muted") {
    return "merch-badge merch-badge-muted";
  }

  return "merch-badge merch-badge-primary";
}

function matchesMerchStatusFilter(item, filterValue) {
  if (filterValue === "published") {
    return item.isPublished;
  }

  if (filterValue === "draft") {
    return !item.isPublished;
  }

  if (filterValue === "low") {
    return item.lowStock;
  }

  if (filterValue === "out") {
    return !item.inStock;
  }

  return true;
}

function sortMerchItemsForPanel(items) {
  return [...items].sort((leftItem, rightItem) => {
    const rankDifference = getMerchStatusRank(leftItem) - getMerchStatusRank(rightItem);

    if (rankDifference) {
      return rankDifference;
    }

    return compareText(leftItem.name, rightItem.name);
  });
}

function exportItemsToCsv(items) {
  downloadCsv({
    fileNamePrefix: "catalogo-merch",
    headers: ["Articulo", "Categoria", "Tipo", "Estado", "Stock", "Coins", "Wishlist"],
    rows: items.map((item) => [
        item.name,
        formatMerchCategoryLabel(item.categoryLabel),
        formatMerchGarmentTypeLabel(item.garmentType),
        getMerchStockLabel(item),
        Number(item.totalStock ?? 0),
        Number(item.priceCoins ?? 0),
        Number(item.wishlistCount ?? 0)
      ])
  });
}

export function AdminMerchPage() {
  const merchQuery = useMerchCatalogQuery();
  const deleteMerchItemMutation = useDeleteMerchItemMutation();
  const { status, setStatus } = useStatusFeedback({
    flashKey: "adminMerchStatus"
  });
  const [searchValue, setSearchValue] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL_FILTER_VALUE);
  const [selectedGarmentType, setSelectedGarmentType] = useState(ALL_FILTER_VALUE);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState(ALL_FILTER_VALUE);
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
  const filteredItems = useMemo(
    () =>
      sortMerchItemsForPanel(
        items.filter((item) => {
          if (selectedCategory !== ALL_FILTER_VALUE && item.categoryLabel !== selectedCategory) {
            return false;
          }

          if (selectedGarmentType !== ALL_FILTER_VALUE && item.garmentType !== selectedGarmentType) {
            return false;
          }

          if (!matchesMerchStatusFilter(item, selectedStatusFilter)) {
            return false;
          }

          return matchesMerchSearch(item, deferredSearchValue);
        })
      ),
    [items, selectedCategory, selectedGarmentType, selectedStatusFilter, deferredSearchValue]
  );
  const {
    currentPage,
    pagedItems,
    rowsPerPage,
    setCurrentPage,
    setRowsPerPage,
    totalPages
  } = usePagedCollection(filteredItems, {
    initialRowsPerPage: 10,
    resetDependencies: [
      deferredSearchValue,
      selectedCategory,
      selectedGarmentType,
      selectedStatusFilter
    ]
  });
  const merchSummary = useMemo(() => {
    let totalStockUnits = 0;
    let publishedCount = 0;
    let inStockCount = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let totalWishlistCount = 0;
    let topWishlistedItem = null;

    for (const item of items) {
      const stockAmount = Number(item.totalStock ?? 0);
      const wishlistCount = Number(item.wishlistCount ?? 0);

      totalStockUnits += stockAmount;
      totalWishlistCount += wishlistCount;

      if (item.isPublished) {
        publishedCount += 1;
      }

      if (item.inStock) {
        inStockCount += 1;
      } else {
        outOfStockCount += 1;
      }

      if (item.lowStock) {
        lowStockCount += 1;
      }

      if (wishlistCount > Number(topWishlistedItem?.wishlistCount ?? 0)) {
        topWishlistedItem = item;
      }
    }

    return {
      totalStockUnits,
      publishedCount,
      inStockCount,
      lowStockCount,
      outOfStockCount,
      draftCount: items.length - publishedCount,
      totalWishlistCount,
      topWishlistedItem
    };
  }, [items]);

  async function handleDeleteItem(item) {
    const confirmed = window.confirm(
      `Eliminar el articulo ${item.name}? Esta accion tambien quita su wishlist asociada.`
    );

    if (!confirmed) {
      return;
    }

    try {
      const result = await deleteMerchItemMutation.mutateAsync(item.itemId);
      setStatus({
        tone: "success",
        message: result?.message ?? "Articulo eliminado correctamente."
      });
    } catch (mutationError) {
      setStatus({
        tone: "warning",
        message: mutationError instanceof Error ? mutationError.message : "No se pudo eliminar el articulo."
      });
    }
  }

  usePageMetadata({
    title: "Panel merch",
    description: "Listado administrativo de articulos, stock y acceso rapido al editor de tienda."
  });

  return (
    <section className="admin-merch-page" aria-labelledby="admin-merch-title">
      {status ? <StatusNotice tone={status.tone}>{status.message}</StatusNotice> : null}

      <div className="admin-merch-overview-grid">
        <section className="admin-merch-summary-card" aria-labelledby="admin-merch-title">
          <p className="eyebrow">Tienda</p>
          <h1 id="admin-merch-title">Panel de tienda</h1>

          <div className="admin-merch-summary-grid">
            <article className="admin-merch-summary-stat">
              <span className="admin-merch-summary-label">Articulos</span>
              <strong>{merchQuery.isLoading ? "..." : items.length}</strong>
            </article>
            <article className="admin-merch-summary-stat">
              <span className="admin-merch-summary-label">Publicados</span>
              <strong>{merchQuery.isLoading ? "..." : merchSummary.publishedCount}</strong>
            </article>
            <article className="admin-merch-summary-stat">
              <span className="admin-merch-summary-label">Con stock</span>
              <strong>{merchQuery.isLoading ? "..." : merchSummary.inStockCount}</strong>
            </article>
          </div>

          <p className="admin-merch-summary-note">
            {merchSummary.topWishlistedItem
              ? `Mas deseado: ${merchSummary.topWishlistedItem.name}`
              : "Todavia no hay articulos guardados en wishlist."}
          </p>
        </section>

        <section className="admin-merch-stock-card" aria-labelledby="admin-merch-stock-title">
          <div>
            <p className="eyebrow">Stock</p>
            <h2 id="admin-merch-stock-title">Pulso rapido</h2>
          </div>

          <dl className="admin-merch-stock-list">
            <div>
              <dt>Unidades totales</dt>
              <dd>{merchQuery.isLoading ? "..." : merchSummary.totalStockUnits}</dd>
            </div>
            <div>
              <dt>Sin stock</dt>
              <dd>{merchQuery.isLoading ? "..." : merchSummary.outOfStockCount}</dd>
            </div>
            <div>
              <dt>Stock bajo</dt>
              <dd>{merchQuery.isLoading ? "..." : merchSummary.lowStockCount}</dd>
            </div>
            <div>
              <dt>Wishlist total</dt>
              <dd>{merchQuery.isLoading ? "..." : merchSummary.totalWishlistCount}</dd>
            </div>
          </dl>

          <p className="admin-merch-stock-note">
            {merchSummary.draftCount
              ? `${merchSummary.draftCount} borradores pendientes de revision.`
              : "No hay borradores pendientes."}
          </p>
        </section>
      </div>

      <div className="admin-users-toolbar admin-events-toolbar">
        <div className="admin-merch-filter-grid">
          <div className="field-group admin-users-search-field">
            <label className="field-label" htmlFor="admin-merch-search">
              Buscar
            </label>
            <div className="field-shell">
              <span className="field-icon">
                <SearchGlyph />
              </span>
              <input
                id="admin-merch-search"
                className="field-input"
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Nombre o descripcion"
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="admin-merch-category-filter">
              Categoria
            </label>
            <div className="field-shell">
              <select
                id="admin-merch-category-filter"
                className="field-input field-input-plain"
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
              >
                <option value={ALL_FILTER_VALUE}>Todas las categorias</option>
                {categoryOptions.map((categoryLabel) => (
                  <option key={categoryLabel} value={categoryLabel}>
                    {formatMerchCategoryLabel(categoryLabel)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="admin-merch-type-filter">
              Tipo
            </label>
            <div className="field-shell">
              <select
                id="admin-merch-type-filter"
                className="field-input field-input-plain"
                value={selectedGarmentType}
                onChange={(event) => setSelectedGarmentType(event.target.value)}
              >
                <option value={ALL_FILTER_VALUE}>Todos los tipos</option>
                {garmentTypeOptions.map((garmentType) => (
                  <option key={garmentType} value={garmentType}>
                    {formatMerchGarmentTypeLabel(garmentType)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="admin-merch-status-filter">
              Estado
            </label>
            <div className="field-shell">
              <select
                id="admin-merch-status-filter"
                className="field-input field-input-plain"
                value={selectedStatusFilter}
                onChange={(event) => setSelectedStatusFilter(event.target.value)}
              >
                <option value={ALL_FILTER_VALUE}>Todos los estados</option>
                <option value="published">Publicados</option>
                <option value="draft">Borradores</option>
                <option value="low">Stock bajo</option>
                <option value="out">Sin stock</option>
              </select>
            </div>
          </div>
        </div>

        <div className="admin-users-toolbar-actions">
          <Link className="button admin-toolbar-button admin-toolbar-button-primary" to="/panel/merch/nuevo">
            <span className="admin-toolbar-button-icon" aria-hidden="true">
              <PlusGlyph />
            </span>
            <span className="admin-toolbar-button-label">Anadir articulo</span>
          </Link>
          <button
            className="button admin-toolbar-button admin-toolbar-button-secondary admin-toolbar-button-text-only"
            type="button"
            onClick={() => exportItemsToCsv(filteredItems)}
            disabled={!filteredItems.length}
          >
            <span className="admin-toolbar-button-label">Exportar CSV</span>
          </button>
          <button
            className="button admin-toolbar-button admin-toolbar-button-secondary"
            type="button"
            onClick={() => void merchQuery.refetch()}
            disabled={merchQuery.isFetching}
          >
            <span className="admin-toolbar-button-icon" aria-hidden="true">
              <RefreshGlyph />
            </span>
            <span className="admin-toolbar-button-label">
              {merchQuery.isFetching ? "Actualizando..." : "Recargar"}
            </span>
          </button>
        </div>
      </div>

      <div className="event-studio-section-head admin-users-directory-head">
        <div>
          <p className="eyebrow">Listado</p>
          <h2>Articulos de tienda</h2>
        </div>
        <span className="tag">
          {filteredItems.length} visibles{filteredItems.length !== items.length ? ` de ${items.length}` : ""}
        </span>
      </div>

      {merchQuery.isLoading ? <p className="empty-state-copy">Cargando articulos...</p> : null}

      {merchQuery.isError ? (
        <StatusNotice tone="warning">
          {merchQuery.error instanceof Error
            ? merchQuery.error.message
            : "No se pudo recuperar el catalogo interno de tienda."}
        </StatusNotice>
      ) : null}

      {!merchQuery.isLoading && !filteredItems.length ? (
        <div className="admin-empty-state">
          <p className="empty-state-title">No hay articulos para este filtro</p>
          <p className="empty-state-copy">
            Ajusta la busqueda o los filtros para volver a ver el catalogo completo.
          </p>
        </div>
      ) : null}

      {!merchQuery.isLoading && filteredItems.length ? (
        <div className="admin-users-table-shell merch-admin-table-shell">
          <table className="data-table admin-users-table merch-admin-table">
            <thead>
              <tr>
                <th scope="col">Articulo</th>
                <th scope="col">Categoria</th>
                <th scope="col">Tipo</th>
                <th scope="col">Estado</th>
                <th scope="col">Stock</th>
                <th scope="col">Coins</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pagedItems.map((item) => {
                const primaryVariant = getMerchPrimaryVariant(item);
                const primaryPhoto = getMerchPrimaryPhoto(item);
                const isDeleting =
                  deleteMerchItemMutation.isPending &&
                  deleteMerchItemMutation.variables === item.itemId;

                return (
                  <tr key={item.itemId} className="admin-users-table-row merch-admin-table-row">
                    <td>
                      <div className="merch-admin-table-product">
                        <div className="merch-admin-table-figure-shell">
                          <MerchProductFigure
                            item={item}
                            variant={primaryVariant}
                            photo={primaryPhoto}
                            className="merch-admin-table-figure"
                            title={item.name}
                          />
                        </div>

                        <div className="admin-users-user-copy">
                          <Link className="admin-users-user-name admin-events-title-link" to={`/tienda/${item.itemId}`}>
                            {item.name}
                          </Link>
                          <span className="admin-users-user-note">
                            {item.shortName || getMerchSizeAvailabilityLabel(item)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>{formatMerchCategoryLabel(item.categoryLabel)}</td>
                    <td>{formatMerchGarmentTypeLabel(item.garmentType)}</td>
                    <td>
                      <div className="admin-users-cell-stack">
                        <span className={getMerchStatusBadgeClassName(item)}>{getMerchStockLabel(item)}</span>
                        <span className="admin-users-cell-note">
                          {item.isPublished ? "Visible en tienda" : "Pendiente de publicar"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="admin-users-cell-stack">
                        <span>{Number(item.totalStock ?? 0)} uds</span>
                        <span className="admin-users-cell-note">{getMerchSizeAvailabilityLabel(item)}</span>
                      </div>
                    </td>
                    <td>{formatMerchCoins(item.priceCoins)}</td>
                    <td>
                      <div className="admin-users-action-row">
                        <Link
                          className="admin-users-icon-button"
                          aria-label={`Editar ${item.name}`}
                          to={`/panel/merch/${item.itemId}/editar`}
                        >
                          <EditGlyph />
                        </Link>
                        <button
                          className="admin-users-icon-button admin-users-icon-button-danger"
                          type="button"
                          aria-label={`Eliminar ${item.name}`}
                          onClick={() => void handleDeleteItem(item)}
                          disabled={isDeleting}
                        >
                          <TrashGlyph />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="admin-users-table-footer">
            <div className="admin-users-table-footer-meta">
              <label className="admin-users-rows-label" htmlFor="admin-merch-rows-per-page">
                Filas por pagina
              </label>
              <select
                id="admin-merch-rows-per-page"
                className="admin-users-rows-select"
                value={rowsPerPage}
                onChange={(event) => setRowsPerPage(Number(event.target.value) || 10)}
              >
                {ROWS_PER_PAGE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span className="admin-users-footer-count">{filteredItems.length} resultados</span>
            </div>

            <div className="admin-users-pagination" aria-label="Paginacion de articulos">
              <button
                className="admin-users-page-button"
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
              >
                Anterior
              </button>
              <button className="admin-users-page-button admin-users-page-button-active" type="button">
                {currentPage}
              </button>
              <button
                className="admin-users-page-button"
                type="button"
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                disabled={currentPage === totalPages}
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
