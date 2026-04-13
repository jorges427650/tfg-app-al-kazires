/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/hooks/usePagedCollection.js
 * Modulo principal: src/shared
 * Rol del fichero: Hook especializado del dominio shared frontend. Encapsula estado, queries o mutaciones relacionadas con use paged collection.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - usePagedCollection()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect, useMemo, useState } from "react";

export function usePagedCollection(
  items,
  {
    initialRowsPerPage = 10,
    resetDependencies = []
  } = {}
) {
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / rowsPerPage));
  const pagedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return items.slice(startIndex, startIndex + rowsPerPage);
  }, [currentPage, items, rowsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [rowsPerPage, ...resetDependencies]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  return {
    currentPage,
    pagedItems,
    rowsPerPage,
    setCurrentPage,
    setRowsPerPage,
    totalPages
  };
}
