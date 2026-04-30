/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/app/shell/AppShell.jsx
 * Modulo principal: src/app
 * Rol del fichero: Archivo de soporte del dominio shell y routing frontend. Participa en la implementacion actual de app shell.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-23
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/events/components/EventsRealtimeBridge.jsx
 * - apps/web/src/shared/components/Glyphs.jsx
 * - apps/web/src/shared/components/InitialsAvatar.jsx
 * - apps/web/src/shared/components/BrandMark.jsx
 * - apps/web/src/shared/auth/roleAccess.js
 * - apps/web/src/app/adminViewMode.js
 * - apps/web/src/app/navigationPersistence.js
 *
 * Puntos de entrada / bloques principales:
 * - AppShell()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { EventsRealtimeBridge } from "../../events/components/EventsRealtimeBridge.jsx";
import { subscribeMerchCartOpen, useMerchCart } from "../../merch/hooks/useMerchCart.js";
import { NotificationCenter } from "../../notifications/components/NotificationCenter.jsx";
import { useNotificationsRealtime } from "../../notifications/hooks/useNotificationsRealtime.js";
import {
  BagGlyph,
  CalendarGlyph,
  CloseGlyph,
  UserGlyph
} from "../../shared/components/Glyphs.jsx";
import { InitialsAvatar } from "../../shared/components/InitialsAvatar.jsx";
import { BrandMark } from "../../shared/components/BrandMark.jsx";
import { useDialogFocusTrap } from "../../shared/hooks/useDialogFocusTrap.js";
import { usePageMotion } from "../../shared/hooks/usePageMotion.js";
import {
  ADMIN_PANEL_ROLE_CODES,
  EVENT_MANAGER_ROLE_CODES,
  GROUP_PANEL_ROLE_CODES,
  MERCH_MANAGER_ROLE_CODES,
  SECTION_PANEL_ROLE_CODES,
  hasAnyRole
} from "../../shared/auth/roleAccess.js";
import {
  isAdminViewingAsUser,
  persistAdminViewMode,
  readAdminViewMode
} from "../adminViewMode.js";
import { persistLastAppPath } from "../navigationPersistence.js";
import {
  GROUP_PANEL_ENABLED,
  SECTION_PANEL_ENABLED
} from "../workspaceFeatureFlags.js";

const mobileNavigation = [
  {
    to: "/",
    label: "Eventos",
    end: true,
    icon: <CalendarGlyph />,
    isActiveWhen: (pathname) => pathname === "/" || pathname.startsWith("/eventos/")
  },
  { to: "/tienda", label: "Tienda", icon: <BagGlyph /> },
  {
    to: "/perfil",
    label: "Perfil",
    icon: <UserGlyph />,
    isActiveWhen: (pathname) => pathname.startsWith("/perfil") || pathname.startsWith("/wallet")
  }
];

const MerchCartDrawer = lazy(() =>
  import("../../merch/components/MerchCartDrawer.jsx").then((module) => ({
    default: module.MerchCartDrawer
  }))
);

const EMPTY_ROLE_CODES = [];

function isNavigationItemActive(item, pathname, routerIsActive) {
  return Boolean(routerIsActive || item.isActiveWhen?.(pathname));
}

function DashboardGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h6.5V4.5H4.5ZM13 19.5h6.5V11H13ZM13 9h6.5V4.5H13ZM4.5 19.5h6.5V14H4.5Z" />
    </svg>
  );
}

function WorkspaceGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16v11H4z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 4h6M9 12h6M9 16h3" />
    </svg>
  );
}

function MenuGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 7.5h15" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 16.5h15" />
    </svg>
  );
}

export function AppShell() {
  const { session, signOut } = useAuth();
  const location = useLocation();
  const notificationCloseKey = useMemo(
    () => `${location.pathname}${location.search}${location.hash}`,
    [location.hash, location.pathname, location.search]
  );
  const navigate = useNavigate();
  const merchCart = useMerchCart();
  const contentMotionRef = useRef(null);
  const roleCodes = session?.roleCodes ?? EMPTY_ROLE_CODES;
  const isAdminUser = hasAnyRole(roleCodes, ADMIN_PANEL_ROLE_CODES);
  const [adminViewMode, setAdminViewMode] = useState(() =>
    isAdminUser ? readAdminViewMode() : "user"
  );
  const [isAdminMobileNavOpen, setAdminMobileNavOpen] = useState(false);
  const [isMerchCartOpen, setMerchCartOpen] = useState(false);
  const adminSidebarRef = useRef(null);
  const adminMobileCloseButtonRef = useRef(null);
  const isUserFacingPath =
    location.pathname === "/" ||
    location.pathname.startsWith("/eventos/") ||
    location.pathname.startsWith("/tienda") ||
    location.pathname.startsWith("/perfil") ||
    location.pathname.startsWith("/wallet");
  const isEventsIndexPath = location.pathname === "/";
  const isMerchPath = location.pathname.startsWith("/tienda");
  const managementNavigation = useMemo(() => {
    const items = [];

    if (hasAnyRole(roleCodes, ADMIN_PANEL_ROLE_CODES)) {
      items.push({
        to: "/panel/admin",
        label: "Admin",
        mobileLabel: "Admin",
        icon: <DashboardGlyph />
      });
    }

    if (hasAnyRole(roleCodes, EVENT_MANAGER_ROLE_CODES)) {
      items.push({
        to: "/panel/eventos",
        label: "Eventos",
        mobileLabel: "Eventos+",
        icon: <CalendarGlyph />
      });
    }

    if (hasAnyRole(roleCodes, MERCH_MANAGER_ROLE_CODES)) {
      items.push({
        to: "/panel/merch",
        label: "Merch",
        mobileLabel: "Merch",
        icon: <BagGlyph />
      });
    }

    if (GROUP_PANEL_ENABLED && hasAnyRole(roleCodes, GROUP_PANEL_ROLE_CODES)) {
      items.push({
        to: "/panel/grupo",
        label: "Grupo",
        icon: <WorkspaceGlyph />
      });
    }

    if (SECTION_PANEL_ENABLED && hasAnyRole(roleCodes, SECTION_PANEL_ROLE_CODES)) {
      items.push({
        to: "/panel/seccion",
        label: "Seccion",
        icon: <UserGlyph />
      });
    }

    return items;
  }, [roleCodes]);

  const isAdminWorkspaceMode = isAdminUser && adminViewMode === "admin";
  const adminNavigation = useMemo(() => {
    const items = [
      {
        to: "/panel/admin",
        label: "Dashboard",
        copy: "Resumen general y accesos",
        icon: <DashboardGlyph />,
        end: true
      },
      {
        to: "/panel/admin/usuarios",
        label: "Usuarios",
        copy: "Roles, secciones y operativa",
        icon: <UserGlyph />
      }
    ];

    if (hasAnyRole(roleCodes, EVENT_MANAGER_ROLE_CODES)) {
      items.push({
        to: "/panel/eventos",
        label: "Eventos",
        copy: "Agenda, publicaciones y check-in",
        icon: <CalendarGlyph />
      });
    }

    if (hasAnyRole(roleCodes, MERCH_MANAGER_ROLE_CODES)) {
      items.push({
        to: "/panel/merch",
        label: "Merch",
        copy: "Catalogo, imagenes y stock",
        icon: <BagGlyph />
      });
    }

    if (GROUP_PANEL_ENABLED && hasAnyRole(roleCodes, GROUP_PANEL_ROLE_CODES)) {
      items.push({
        to: "/panel/grupo",
        label: "Grupo",
        copy: "Operativa general del grupo",
        icon: <WorkspaceGlyph />
      });
    }

    if (SECTION_PANEL_ENABLED && hasAnyRole(roleCodes, SECTION_PANEL_ROLE_CODES)) {
      items.push({
        to: "/panel/seccion",
        label: "Seccion",
        copy: "Panel por rama y seguimiento",
        icon: <UserGlyph />
      });
    }

    return items;
  }, [roleCodes]);
  const showEmbeddedManagementNavigation =
    managementNavigation.length > 0 && !isAdminViewingAsUser(isAdminUser);
  const currentAdminItem = useMemo(
    () => adminNavigation.find(
      (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
    ) ?? adminNavigation[0] ?? null,
    [adminNavigation, location.pathname]
  );
  const mobileManagementNavigation = useMemo(() => (
    showEmbeddedManagementNavigation
      ? managementNavigation.map((item) => ({
        ...item,
        label: item.mobileLabel ?? item.label
      }))
      : []
  ), [managementNavigation, showEmbeddedManagementNavigation]);
  const mobileCompactNavigation = useMemo(
    () => [...mobileNavigation, ...mobileManagementNavigation],
    [mobileManagementNavigation]
  );
  const mobileCompactNavStyle = useMemo(
    () => ({
      gridTemplateColumns: `repeat(${mobileCompactNavigation.length}, minmax(0, 1fr))`
    }),
    [mobileCompactNavigation.length]
  );
  const openMerchCartDrawer = useCallback(() => {
    setMerchCartOpen(true);
  }, []);
  const closeMerchCartDrawer = useCallback(() => {
    setMerchCartOpen(false);
  }, []);

  usePageMotion(
    contentMotionRef,
    `${isAdminWorkspaceMode ? "admin" : "app"}:${location.pathname}${location.search}${location.hash}`
  );

  useNotificationsRealtime(Boolean(session));

  useDialogFocusTrap({
    active: isAdminMobileNavOpen,
    dialogRef: adminSidebarRef,
    initialFocusRef: adminMobileCloseButtonRef,
    onDismiss: () => setAdminMobileNavOpen(false)
  });

  useEffect(() => {
    setAdminViewMode(isAdminUser ? readAdminViewMode() : "user");
  }, [isAdminUser, session?.userId]);

  useEffect(() => {
    if (!isAdminUser) {
      return;
    }

    persistAdminViewMode(adminViewMode);
  }, [adminViewMode, isAdminUser]);

  useEffect(() => {
    if (isAdminWorkspaceMode && isUserFacingPath) {
      navigate("/panel/admin", { replace: true, viewTransition: true });
    }
  }, [isAdminWorkspaceMode, isUserFacingPath, navigate]);

  useEffect(() => {
    persistLastAppPath(location);
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    setAdminMobileNavOpen(false);
  }, [isAdminWorkspaceMode, location.pathname, location.search, location.hash]);

  useEffect(
    () => subscribeMerchCartOpen(openMerchCartDrawer),
    [openMerchCartDrawer]
  );

  useEffect(() => {
    if (!isMerchPath) {
      return;
    }

    void import("../../merch/components/MerchCartDrawer.jsx");
  }, [isMerchPath]);

  const handleAdminViewModeChange = useCallback((nextMode) => {
    const normalizedNextMode = nextMode === "admin" ? "admin" : "user";

    if (normalizedNextMode === adminViewMode) {
      return;
    }

    setAdminViewMode(normalizedNextMode);
    navigate(normalizedNextMode === "admin" ? "/panel/admin" : "/", {
      replace: false,
      viewTransition: true
    });
  }, [adminViewMode, navigate]);

  const handleToggleAdminViewMode = useCallback(() => {
    handleAdminViewModeChange(isAdminWorkspaceMode ? "user" : "admin");
  }, [handleAdminViewModeChange, isAdminWorkspaceMode]);

  if (isAdminWorkspaceMode) {
    return (
      <div className={isAdminMobileNavOpen ? "admin-shell admin-shell-nav-open" : "admin-shell"}>
        <EventsRealtimeBridge enabled={Boolean(session)} />

        <a className="skip-link" href="#main-content">
          Saltar al contenido principal
        </a>

        <button
          className="admin-shell-overlay"
          type="button"
          aria-label="Cerrar navegacion del panel"
          aria-hidden={isAdminMobileNavOpen ? undefined : "true"}
          tabIndex={isAdminMobileNavOpen ? 0 : -1}
          onClick={() => setAdminMobileNavOpen(false)}
        />

        <aside
          id="admin-shell-sidebar"
          ref={adminSidebarRef}
          className="admin-shell-sidebar"
          role={isAdminMobileNavOpen ? "dialog" : undefined}
          aria-modal={isAdminMobileNavOpen ? "true" : undefined}
          aria-label={isAdminMobileNavOpen ? "Menu del panel" : undefined}
          tabIndex={isAdminMobileNavOpen ? -1 : undefined}
        >
          <div className="admin-shell-sidebar-topbar">
            <Link className="admin-shell-brand" to="/panel/admin" viewTransition>
              <BrandMark />
              <div className="admin-shell-brand-copy">
                <p className="eyebrow">Administracion</p>
                <p className="admin-shell-brand-title">Al-Kazires</p>
              </div>
            </Link>

            <button
              ref={adminMobileCloseButtonRef}
              className="admin-shell-mobile-close"
              type="button"
              aria-label="Cerrar menu del panel"
              onClick={() => setAdminMobileNavOpen(false)}
            >
              <CloseGlyph />
            </button>
          </div>

          <div className="admin-shell-profile">
            <div className="admin-shell-profile-avatar-shell">
              <InitialsAvatar className="admin-shell-avatar" fullName={session?.fullName} fallback="AK" />
              <span className="admin-shell-profile-presence" aria-hidden="true" />
            </div>
            <div className="admin-shell-profile-copy">
              <div className="admin-shell-profile-status-row">
                <p className="admin-shell-profile-kicker">Cuenta activa</p>
              </div>
              <p className="admin-shell-profile-name">{session?.fullName ?? "Admin"}</p>
              <p className="admin-shell-profile-meta">{session?.email ?? "Sin correo"}</p>
            </div>
          </div>

          <nav className="admin-shell-nav" aria-labelledby="admin-shell-nav-title">
            <div className="admin-shell-section-head">
              <p className="eyebrow" id="admin-shell-nav-title">
                Navegacion
              </p>
              <p className="admin-shell-section-copy">
                Accesos directos a cada area con el estado activo y el foco bien visibles.
              </p>
            </div>

            <ul className="admin-shell-nav-list">
              {adminNavigation.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    viewTransition
                    className={({ isActive }) =>
                      isActive ? "admin-shell-nav-link admin-shell-nav-link-active" : "admin-shell-nav-link"
                    }
                  >
                    <span className="admin-shell-nav-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="admin-shell-nav-copy">
                      <span className="admin-shell-nav-label">{item.label}</span>
                      <span className="admin-shell-nav-subcopy">{item.copy}</span>
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="admin-shell-footer">
            <button className="button admin-shell-signout-button" type="button" onClick={() => signOut()}>
              Cerrar sesion
            </button>
          </div>
        </aside>

        <div className="admin-shell-main">
          <header className="admin-shell-topbar">
            <div>
              <p className="eyebrow">Panel interno</p>
              <p className="admin-shell-title">{currentAdminItem?.label ?? "Dashboard"}</p>
              <p className="admin-shell-copy">
                {currentAdminItem?.copy ?? "Control centralizado del funcionamiento interno del grupo."}
              </p>
            </div>

            <div className="admin-shell-topbar-actions">
              <NotificationCenter enabled={Boolean(session)} closeKey={notificationCloseKey} />
              <button
                className={
                  isAdminWorkspaceMode
                    ? "app-view-mode-toggle app-view-mode-toggle-active"
                    : "app-view-mode-toggle"
                }
                type="button"
                role="switch"
                onClick={handleToggleAdminViewMode}
                aria-checked={isAdminWorkspaceMode}
                aria-label={
                  isAdminWorkspaceMode
                    ? "Cambiar a vista usuario"
                    : "Cambiar a panel de gestion"
                }
              >
                <span className="app-view-mode-toggle-option">Usuario</span>
                <span className="app-view-mode-toggle-option">Panel</span>
                <span className="app-view-mode-toggle-knob" aria-hidden="true" />
              </button>
              <button
                className="app-icon-button admin-shell-mobile-menu-button"
                type="button"
                aria-label="Abrir menu del panel"
                aria-controls="admin-shell-sidebar"
                aria-expanded={isAdminMobileNavOpen}
                onClick={() => setAdminMobileNavOpen(true)}
              >
                <MenuGlyph />
              </button>
              <button className="button button-secondary" type="button" onClick={() => signOut()}>
                Cerrar sesion
              </button>
            </div>
          </header>

          <main id="main-content" className="admin-shell-content" ref={contentMotionRef} data-motion-root="admin">
            <Outlet />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={isEventsIndexPath ? "site-shell site-shell-events site-shell-events-index" : "site-shell site-shell-events"}>
      <EventsRealtimeBridge
        enabled={Boolean(session)}
      />

      <a className="skip-link" href="#main-content">
        Saltar al contenido principal
      </a>

      <header className={isEventsIndexPath ? "app-topbar app-topbar-events app-topbar-events-index" : "app-topbar app-topbar-events"}>
        <Link className="app-brand-inline" to="/" viewTransition>
          <BrandMark />
          <span>Al-Kazires</span>
        </Link>

        <nav className="app-topbar-nav app-topbar-nav-layout" aria-label="Navegacion principal">
          {mobileNavigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              viewTransition
              className={({ isActive }) =>
                isNavigationItemActive(item, location.pathname, isActive)
                  ? "app-topbar-nav-link app-topbar-nav-link-active"
                  : "app-topbar-nav-link"
              }
            >
              {item.label}
            </NavLink>
          ))}

          {showEmbeddedManagementNavigation ? (
            <div className="app-topbar-management-cluster">
              {managementNavigation.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  viewTransition
                  className={({ isActive }) =>
                    isActive
                      ? "app-topbar-nav-link app-topbar-nav-link-active"
                      : "app-topbar-nav-link"
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          ) : null}
        </nav>

        {isMerchPath ? (
          <button
            className="app-notification-button app-cart-button"
            type="button"
            aria-label="Abrir carrito"
            onClick={openMerchCartDrawer}
          >
            <BagGlyph />
            {merchCart.itemCount ? (
              <span className="app-cart-count" aria-label={`${merchCart.itemCount} articulos en el carrito`}>
                {merchCart.itemCount}
              </span>
            ) : null}
          </button>
        ) : (
          <NotificationCenter enabled={Boolean(session)} closeKey={notificationCloseKey} />
        )}

        {isAdminUser ? (
          <div className="app-topbar-actions">
            <button
              className={
                isAdminWorkspaceMode
                  ? "app-view-mode-toggle app-view-mode-toggle-active"
                  : "app-view-mode-toggle"
              }
              type="button"
              role="switch"
              onClick={handleToggleAdminViewMode}
              aria-checked={isAdminWorkspaceMode}
              aria-label={
                isAdminWorkspaceMode
                  ? "Cambiar a vista usuario"
                  : "Cambiar a panel de gestion"
              }
            >
              <span className="app-view-mode-toggle-option">Usuario</span>
              <span className="app-view-mode-toggle-option">Panel</span>
              <span className="app-view-mode-toggle-knob" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="site-main site-main-events" ref={contentMotionRef} data-motion-root="app">
        <Outlet />
      </main>

      <nav
        className={
          mobileCompactNavigation.length > 4
            ? "app-bottom-nav app-bottom-nav-dense"
            : "app-bottom-nav"
        }
        aria-label="Navegacion principal movil"
        style={mobileCompactNavStyle}
      >
        {mobileCompactNavigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            viewTransition
            className={({ isActive }) =>
              isNavigationItemActive(item, location.pathname, isActive)
                ? "app-bottom-nav-link app-bottom-nav-link-active"
                : "app-bottom-nav-link"
            }
          >
            <span className="app-bottom-nav-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {isMerchCartOpen ? (
        <Suspense fallback={null}>
          <MerchCartDrawer
            open={isMerchCartOpen}
            onClose={closeMerchCartDrawer}
            cart={merchCart}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
