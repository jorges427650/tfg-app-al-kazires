/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/workspace/pages/AdminPanelPage.jsx
 * Modulo principal: src/workspace
 * Rol del fichero: Pantalla React del dominio workspace interno frontend. Presenta la ruta o vista operativa asociada a admin panel page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - AdminPanelPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

export function AdminPanelPage() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.hash !== "#crear-evento") {
      return;
    }

    navigate("/panel/eventos", {
      replace: true
    });
  }, [location.hash, navigate]);

  return <Outlet />;
}
