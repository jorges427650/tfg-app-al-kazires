/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/app/router.jsx
 * Modulo principal: src/app
 * Rol del fichero: Mapa de rutas de la SPA y punto principal de control de acceso por sesion, rol y modo administrativo.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/components/PublicOnlyRoute.jsx
 * - apps/web/src/auth/components/RequireAuth.jsx
 * - apps/web/src/auth/components/RequireRole.jsx
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/events/pages/EventsPage.jsx
 * - apps/web/src/shared/components/RoutePendingState.jsx
 * - apps/web/src/shared/pages/NotFoundPage.jsx
 * - apps/web/src/shared/pages/RouteErrorPage.jsx
 *
 * Puntos de entrada / bloques principales:
 * - router
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Suspense, lazy } from "react";
import { Navigate, createBrowserRouter, useNavigationType } from "react-router-dom";
import { PublicOnlyRoute } from "../auth/components/PublicOnlyRoute.jsx";
import { RequireAuth } from "../auth/components/RequireAuth.jsx";
import { RequireRole } from "../auth/components/RequireRole.jsx";
import { useAuth } from "../auth/context/AuthContext.jsx";
import { RoutePendingState } from "../shared/components/RoutePendingState.jsx";
import { NotFoundPage } from "../shared/pages/NotFoundPage.jsx";
import { RouteErrorPage } from "../shared/pages/RouteErrorPage.jsx";
import {
  ADMIN_PANEL_ROLE_CODES,
  EVENT_CREATOR_ROLE_CODES,
  EVENT_MANAGER_ROLE_CODES,
  GROUP_PANEL_ROLE_CODES,
  MERCH_MANAGER_ROLE_CODES,
  SECTION_PANEL_ROLE_CODES
} from "../shared/auth/roleAccess.js";
import { readAdminViewMode } from "./adminViewMode.js";
import { readLastAppPath } from "./navigationPersistence.js";
import { AppShell } from "./shell/AppShell.jsx";
import {
  GROUP_PANEL_ENABLED,
  SECTION_PANEL_ENABLED
} from "./workspaceFeatureFlags.js";

function loadNamedPage(loadModule, exportName) {
  return lazy(() =>
    loadModule().then((module) => ({
      default: module[exportName]
    }))
  );
}

function renderLazyRoute(LazyPage, fallbackProps = {}, pageProps = null) {
  return (
    <Suspense fallback={<RoutePendingState {...fallbackProps} />}>
      <LazyPage {...(pageProps ?? {})} />
    </Suspense>
  );
}

const AuthPage = loadNamedPage(() => import("../auth/pages/AuthPage.jsx"), "AuthPage");
const EventsPage = loadNamedPage(() => import("../events/pages/EventsPage.jsx"), "EventsPage");
const PasswordSetupPage = loadNamedPage(
  () => import("../auth/pages/PasswordSetupPage.jsx"),
  "PasswordSetupPage"
);
const EventDetailPage = loadNamedPage(() => import("../events/pages/EventDetailPage.jsx"), "EventDetailPage");
const MerchPage = loadNamedPage(() => import("../merch/pages/MerchPage.jsx"), "MerchPage");
const MerchOrdersPage = loadNamedPage(
  () => import("../merch/pages/MerchOrdersPage.jsx"),
  "MerchOrdersPage"
);
const MerchItemDetailPage = loadNamedPage(
  () => import("../merch/pages/MerchItemDetailPage.jsx"),
  "MerchItemDetailPage"
);
const ProfilePage = loadNamedPage(() => import("../profile/pages/ProfilePage.jsx"), "ProfilePage");
const WalletPage = loadNamedPage(() => import("../wallet/pages/WalletPage.jsx"), "WalletPage");
const SettingsPage = loadNamedPage(() => import("../settings/pages/SettingsPage.jsx"), "SettingsPage");
const AdminPanelPage = loadNamedPage(() => import("../workspace/pages/AdminPanelPage.jsx"), "AdminPanelPage");
const AdminDashboardHomePage = loadNamedPage(
  () => import("../workspace/pages/AdminDashboardHomePage.jsx"),
  "AdminDashboardHomePage"
);
const AdminUsersPage = loadNamedPage(() => import("../auth/admin/pages/AdminUsersPage.jsx"), "AdminUsersPage");
const AdminEventsPage = loadNamedPage(
  () => import("../events/admin/pages/AdminEventsPage.jsx"),
  "AdminEventsPage"
);
const AdminEventEditorPage = loadNamedPage(
  () => import("../events/admin/pages/AdminEventEditorPage.jsx"),
  "AdminEventEditorPage"
);
const AdminMerchPage = loadNamedPage(() => import("../merch/admin/pages/AdminMerchPage.jsx"), "AdminMerchPage");
const AdminMerchEditorPage = loadNamedPage(
  () => import("../merch/admin/pages/AdminMerchEditorPage.jsx"),
  "AdminMerchEditorPage"
);
const GroupPanelPage = loadNamedPage(() => import("../workspace/pages/GroupPanelPage.jsx"), "GroupPanelPage");
const SectionPanelPage = loadNamedPage(
  () => import("../workspace/pages/SectionPanelPage.jsx"),
  "SectionPanelPage"
);
const LegalPage = loadNamedPage(() => import("../legal/pages/LegalPage.jsx"), "LegalPage");

// The index route decides whether the user lands in the public experience or
// returns to the admin workspace they were using before reloading.
function AppHomeIndex() {
  const { session } = useAuth();
  const navigationType = useNavigationType();
  const restoredPath = readLastAppPath("/");
  const roleCodes = session?.roleCodes ?? [];
  const isAdminUser = roleCodes.includes("ADMIN");
  const adminViewMode = isAdminUser ? readAdminViewMode() : "user";

  if (isAdminUser && adminViewMode === "admin") {
    if (restoredPath.startsWith("/panel/")) {
      return <Navigate to={restoredPath} replace />;
    }

    return <Navigate to="/panel/admin" replace />;
  }

  if (navigationType === "POP" && restoredPath && restoredPath !== "/") {
    if (isAdminUser && adminViewMode === "user" && restoredPath.startsWith("/panel/")) {
      return <Navigate to="/" replace />;
    }

    return <Navigate to={restoredPath} replace />;
  }

  return renderLazyRoute(EventsPage, {
    title: "Cargando eventos",
    copy: "Estamos preparando la agenda del grupo."
  });
}

const routeErrorElement = <RouteErrorPage />;

// The route tree doubles as the main access-control map of the SPA.
export const router = createBrowserRouter([
  {
    path: "/acceso",
    errorElement: routeErrorElement,
    element: (
      <PublicOnlyRoute>
        {renderLazyRoute(AuthPage, {
          title: "Cargando acceso",
          copy: "Estamos preparando el flujo de autenticacion."
        })}
      </PublicOnlyRoute>
    )
  },
  {
    path: "/legal/:documentId",
    errorElement: routeErrorElement,
    element: renderLazyRoute(LegalPage, {
      title: "Cargando documento legal",
      copy: "Estamos recuperando el contenido legal solicitado."
    })
  },
  {
    path: "/activar",
    errorElement: routeErrorElement,
    element: renderLazyRoute(PasswordSetupPage, {
      title: "Preparando activacion",
      copy: "Estamos cargando el asistente de alta."
    })
  },
  {
    path: "/recuperar",
    errorElement: routeErrorElement,
    element: renderLazyRoute(
      PasswordSetupPage,
      {
        title: "Preparando recuperacion",
        copy: "Estamos cargando el flujo para restablecer la clave."
      },
      { mode: "reset" }
    )
  },
  {
    path: "/",
    errorElement: routeErrorElement,
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    children: [
      {
        index: true,
        element: <AppHomeIndex />
      },
      {
        path: "eventos/:eventId",
        element: renderLazyRoute(EventDetailPage, {
          title: "Cargando evento",
          copy: "Estamos preparando el detalle del evento."
        })
      },
      {
        path: "tienda",
        element: renderLazyRoute(MerchPage, {
          title: "Cargando tienda",
          copy: "Estamos preparando el catalogo actual."
        })
      },
      {
        path: "tienda/pedidos",
        element: renderLazyRoute(MerchOrdersPage, {
          title: "Cargando pedidos",
          copy: "Estamos preparando tu seguimiento de tienda."
        })
      },
      {
        path: "tienda/:itemId",
        element: renderLazyRoute(MerchItemDetailPage, {
          title: "Cargando articulo",
          copy: "Estamos reuniendo la informacion del articulo."
        })
      },
      {
        path: "perfil",
        element: renderLazyRoute(ProfilePage, {
          title: "Cargando perfil",
          copy: "Estamos preparando tu espacio personal."
        })
      },
      {
        path: "wallet",
        element: renderLazyRoute(WalletPage, {
          title: "Cargando wallet",
          copy: "Estamos reuniendo tus coins y movimientos."
        })
      },
      {
        path: "perfil/ajustes",
        element: renderLazyRoute(SettingsPage, {
          title: "Cargando ajustes",
          copy: "Estamos preparando la configuracion de tu cuenta."
        })
      },
      {
        path: "panel/admin",
        element: (
          <RequireRole allowedRoles={ADMIN_PANEL_ROLE_CODES}>
            {renderLazyRoute(AdminPanelPage, {
              title: "Cargando panel admin",
              copy: "Estamos preparando el espacio de administracion."
            })}
          </RequireRole>
        ),
        children: [
          {
            index: true,
            element: renderLazyRoute(AdminDashboardHomePage, {
              title: "Cargando dashboard",
              copy: "Estamos reuniendo el resumen operativo."
            })
          },
          {
            path: "usuarios",
            element: renderLazyRoute(AdminUsersPage, {
              title: "Cargando usuarios",
              copy: "Estamos preparando el directorio administrativo."
            })
          },
          {
            path: "eventos",
            element: <Navigate to="/panel/eventos" replace />
          }
        ]
      },
      {
        path: "panel/eventos",
        element: (
          <RequireRole allowedRoles={EVENT_MANAGER_ROLE_CODES}>
            {renderLazyRoute(AdminEventsPage, {
              title: "Cargando eventos",
              copy: "Estamos preparando la agenda administrativa."
            })}
          </RequireRole>
        )
      },
      {
        path: "panel/eventos/nuevo",
        element: (
          <RequireRole allowedRoles={EVENT_CREATOR_ROLE_CODES}>
            {renderLazyRoute(AdminEventEditorPage, {
              title: "Preparando editor de eventos",
              copy: "Estamos cargando el formulario de alta."
            })}
          </RequireRole>
        )
      },
      {
        path: "panel/eventos/:eventId/editar",
        element: (
          <RequireRole allowedRoles={EVENT_MANAGER_ROLE_CODES}>
            {renderLazyRoute(AdminEventEditorPage, {
              title: "Preparando editor de eventos",
              copy: "Estamos cargando el formulario del evento."
            })}
          </RequireRole>
        )
      },
      {
        path: "panel/merch",
        element: (
          <RequireRole allowedRoles={MERCH_MANAGER_ROLE_CODES}>
            {renderLazyRoute(AdminMerchPage, {
              title: "Cargando tienda interna",
              copy: "Estamos preparando el panel de catalogo y stock."
            })}
          </RequireRole>
        )
      },
      {
        path: "panel/merch/nuevo",
        element: (
          <RequireRole allowedRoles={MERCH_MANAGER_ROLE_CODES}>
            {renderLazyRoute(AdminMerchEditorPage, {
              title: "Preparando editor de articulos",
              copy: "Estamos cargando el formulario de tienda."
            })}
          </RequireRole>
        )
      },
      {
        path: "panel/merch/:itemId/editar",
        element: (
          <RequireRole allowedRoles={MERCH_MANAGER_ROLE_CODES}>
            {renderLazyRoute(AdminMerchEditorPage, {
              title: "Preparando editor de articulos",
              copy: "Estamos cargando el articulo para su edicion."
            })}
          </RequireRole>
        )
      },
      {
        path: "panel/grupo",
        element: GROUP_PANEL_ENABLED ? (
          <RequireRole allowedRoles={GROUP_PANEL_ROLE_CODES}>
            {renderLazyRoute(GroupPanelPage, {
              title: "Cargando panel de grupo",
              copy: "Estamos preparando la operativa general."
            })}
          </RequireRole>
        ) : (
          <Navigate to="/" replace />
        )
      },
      {
        path: "panel/seccion",
        element: SECTION_PANEL_ENABLED ? (
          <RequireRole allowedRoles={SECTION_PANEL_ROLE_CODES}>
            {renderLazyRoute(SectionPanelPage, {
              title: "Cargando panel de seccion",
              copy: "Estamos preparando el seguimiento por rama."
            })}
          </RequireRole>
        ) : (
          <Navigate to="/" replace />
        )
      },
      {
        path: "*",
        element: <NotFoundPage />
      }
    ]
  },
  {
    path: "*",
    element: <NotFoundPage />
  }
]);
