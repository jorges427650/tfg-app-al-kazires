/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/main.jsx
 * Modulo principal: proyecto
 * Rol del fichero: Archivo de soporte del dominio proyecto. Participa en la implementacion actual de main.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/app/router.jsx
 * - apps/web/src/app/providers/AppProviders.jsx
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import { router } from "./app/router.jsx";
import { AppProviders } from "./app/providers/AppProviders.jsx";
import "./shared/styles/tokens.css";
import "./shared/styles/base.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </React.StrictMode>
);
