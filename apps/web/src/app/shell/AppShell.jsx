/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/app/shell/AppShell.jsx
 * Modulo principal: src/app
 * Rol del fichero: Archivo de soporte del dominio shell y routing frontend. Participa en la implementacion actual de app shell.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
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
import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { EventsRealtimeBridge } from "../../events/components/EventsRealtimeBridge.jsx";
import {
  BagGlyph,
  CalendarGlyph,
  PlusGlyph,
  UserGlyph
} from "../../shared/components/Glyphs.jsx";
import { InitialsAvatar } from "../../shared/components/InitialsAvatar.jsx";
import { BrandMark } from "../../shared/components/BrandMark.jsx";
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

const mobileNavigation = [
  { to: "/", label: "Eventos", end: true, icon: <CalendarGlyph /> },
  { to: "/tienda", label: "Tienda", icon: <BagGlyph /> },
  { to: "/perfil", label: "Perfil", icon: <UserGlyph /> }
];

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

function buildMobileManagementEntry(pathname, managementNavigation) {
  if (!managementNavigation.length) {
    return null;
  }

  const currentItem =
    managementNavigation.find(
      (item) => pathname === item.to || pathname.startsWith(`${item.to}/`)
    ) ?? null;

  if (currentItem) {
    return {
      to: currentItem.to,
      label: currentItem.mobileLabel ?? currentItem.label,
      icon: currentItem.icon ?? <PlusGlyph />
    };
  }

  const fallbackItem = managementNavigation[0];

  return {
    to: fallbackItem.to,
    label: "Gestion",
    icon: fallbackItem.icon ?? <PlusGlyph />
  };
}

export function AppShell() {
  const { session, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const roleCodes = session?.roleCodes ?? [];
  const isAdminUser = hasAnyRole(roleCodes, ADMIN_PANEL_ROLE_CODES);
  const [adminViewMode, setAdminViewMode] = useState(() =>
    isAdminUser ? readAdminViewMode() : "user"
  );
  const managementNavigation = [];
  const isUserFacingPath =
    location.pathname === "/" ||
    location.pathname.startsWith("/eventos/") ||
    location.pathname.startsWith("/tienda") ||
    location.pathname.startsWith("/perfil") ||
    location.pathname.startsWith("/wallet");

  if (hasAnyRole(roleCodes, ADMIN_PANEL_ROLE_CODES)) {
    managementNavigation.push({
      to: "/panel/admin",
      label: "Admin",
      mobileLabel: "Admin",
      icon: <DashboardGlyph />
    });
  }

  if (hasAnyRole(roleCodes, EVENT_MANAGER_ROLE_CODES)) {
    managementNavigation.push({
      to: "/panel/eventos",
      label: "Eventos",
      icon: <CalendarGlyph />
    });
  }

  if (hasAnyRole(roleCodes, MERCH_MANAGER_ROLE_CODES)) {
    managementNavigation.push({
      to: "/panel/merch",
      label: "Tienda",
      icon: <BagGlyph />
    });
  }

  if (hasAnyRole(roleCodes, GROUP_PANEL_ROLE_CODES)) {
    managementNavigation.push({
      to: "/panel/grupo",
      label: "Grupo",
      icon: <WorkspaceGlyph />
    });
  }

  if (hasAnyRole(roleCodes, SECTION_PANEL_ROLE_CODES)) {
    managementNavigation.push({
      to: "/panel/seccion",
      label: "Seccion",
      icon: <UserGlyph />
    });
  }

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
        label: "Tienda",
        copy: "Catalogo, imagenes y stock",
        icon: <BagGlyph />
      });
    }

    if (hasAnyRole(roleCodes, GROUP_PANEL_ROLE_CODES)) {
      items.push({
        to: "/panel/grupo",
        label: "Grupo",
        copy: "Operativa general del grupo",
        icon: <WorkspaceGlyph />
      });
    }

    if (hasAnyRole(roleCodes, SECTION_PANEL_ROLE_CODES)) {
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
  const currentAdminItem =
    adminNavigation.find(
      (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
    ) ?? adminNavigation[0] ?? null;
  const mobileManagementEntry = showEmbeddedManagementNavigation
    ? buildMobileManagementEntry(location.pathname, managementNavigation)
    : null;
  const mobileCompactNavigation = mobileManagementEntry
    ? [...mobileNavigation, mobileManagementEntry]
    : mobileNavigation;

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
      navigate("/panel/admin", { replace: true });
    }
  }, [isAdminWorkspaceMode, isUserFacingPath, navigate]);

  useEffect(() => {
    persistLastAppPath(location);
  }, [location.pathname, location.search, location.hash]);

  function handleAdminViewModeChange(nextMode) {
    const normalizedNextMode = nextMode === "admin" ? "admin" : "user";

    if (normalizedNextMode === adminViewMode) {
      return;
    }

    setAdminViewMode(normalizedNextMode);
    navigate(normalizedNextMode === "admin" ? "/panel/admin" : "/", { replace: false });
  }

  function handleToggleAdminViewMode() {
    handleAdminViewModeChange(isAdminWorkspaceMode ? "user" : "admin");
  }

  if (isAdminWorkspaceMode) {
    return (
      <div className="admin-shell">
        <EventsRealtimeBridge enabled={Boolean(session)} />

        <a className="skip-link" href="#main-content">
          Saltar al contenido principal
        </a>

        <aside className="admin-shell-sidebar">
          <Link className="admin-shell-brand" to="/panel/admin">
            <BrandMark />
            <div className="admin-shell-brand-copy">
              <p className="eyebrow">Administracion</p>
              <p className="admin-shell-brand-title">Al-Kazires</p>
            </div>
          </Link>

          <div className="admin-shell-profile">
            <InitialsAvatar className="admin-shell-avatar" fullName={session?.fullName} fallback="AK" />
            <div className="admin-shell-profile-copy">
              <p className="admin-shell-profile-kicker">Cuenta activa</p>
              <p className="admin-shell-profile-name">{session?.fullName ?? "Admin"}</p>
              <p className="admin-shell-profile-meta">{session?.email ?? "Sin correo"}</p>
            </div>
          </div>

          <div className="admin-shell-mode-card" aria-labelledby="admin-workspace-mode-title">
            <div className="admin-shell-section-head">
              <p className="eyebrow" id="admin-workspace-mode-title">
                Modo de trabajo
              </p>
              <p className="admin-shell-section-copy">
                Cambia entre la gestion interna y la vista publica con un selector mas claro.
              </p>
            </div>

            <div className="admin-shell-mode-switch" role="group" aria-label="Seleccion de modo de trabajo">
              <button
                className={
                  isAdminWorkspaceMode
                    ? "admin-shell-mode-option admin-shell-mode-option-active"
                    : "admin-shell-mode-option"
                }
                type="button"
                onClick={() => handleAdminViewModeChange("admin")}
                aria-pressed={isAdminWorkspaceMode}
              >
                Admin
              </button>
              <button
                className={
                  !isAdminWorkspaceMode
                    ? "admin-shell-mode-option admin-shell-mode-option-active"
                    : "admin-shell-mode-option"
                }
                type="button"
                onClick={() => handleAdminViewModeChange("user")}
                aria-pressed={!isAdminWorkspaceMode}
              >
                Usuario
              </button>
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
              <button className="button button-secondary" type="button" onClick={handleToggleAdminViewMode}>
                Vista usuario
              </button>
              <button className="button button-secondary" type="button" onClick={() => signOut()}>
                Cerrar sesion
              </button>
            </div>
          </header>

          <main id="main-content" className="admin-shell-content">
            <Outlet />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="site-shell site-shell-events">
      <EventsRealtimeBridge enabled={Boolean(session)} />

      <a className="skip-link" href="#main-content">
        Saltar al contenido principal
      </a>

      <header className="app-topbar app-topbar-events">
        <Link className="app-brand-inline" to="/">
          <BrandMark />
          <span>Al-Kazires</span>
        </Link>

        <nav className="app-topbar-nav app-topbar-nav-layout" aria-label="Navegacion principal">
          {mobileNavigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive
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
                  : "Cambiar a vista desarrollador"
              }
            >
              <span className="app-view-mode-toggle-option">Usuario</span>
              <span className="app-view-mode-toggle-option">Dev</span>
              <span className="app-view-mode-toggle-knob" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="site-main site-main-events">
        <Outlet />
      </main>

      <nav
        className="app-bottom-nav"
        aria-label="Navegacion principal movil"
        style={{ gridTemplateColumns: `repeat(${mobileCompactNavigation.length}, minmax(0, 1fr))` }}
      >
        {mobileCompactNavigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              isActive ? "app-bottom-nav-link app-bottom-nav-link-active" : "app-bottom-nav-link"
            }
          >
            <span className="app-bottom-nav-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
