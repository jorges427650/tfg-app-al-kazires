/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/profile/pages/ProfilePage.jsx
 * Modulo principal: src/profile
 * Rol del fichero: Pantalla React del dominio profile frontend. Presenta la ruta o vista operativa asociada a profile page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/app/adminViewMode.js
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/auth/hooks/useOwnProfileMediaQuery.js
 * - apps/web/src/shared/components/InitialsAvatar.jsx
 * - apps/web/src/shared/hooks/usePageMetadata.js
 * - apps/web/src/shared/sections/sectionCatalog.js
 * - apps/web/src/profile/components/AdminProfileDashboardSection.jsx
 * - apps/web/src/profile/components/ConnectedMemberProfileSections.jsx
 *
 * Puntos de entrada / bloques principales:
 * - ProfilePage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Link } from "react-router-dom";
import { isAdminViewingAsUser } from "../../app/adminViewMode.js";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { useOwnProfileMediaQuery } from "../../auth/hooks/useOwnProfileMediaQuery.js";
import { InitialsAvatar } from "../../shared/components/InitialsAvatar.jsx";
import { usePageMetadata } from "../../shared/hooks/usePageMetadata.js";
import { formatSectionLabel } from "../../shared/sections/sectionCatalog.js";
import { AdminProfileDashboardSection } from "../components/AdminProfileDashboardSection.jsx";
import { ConnectedMemberProfileSections } from "../components/ConnectedMemberProfileSections.jsx";
import { formatBirthDate, formatJoinDate } from "../utils/profileFormatters.js";

function hasProfilePhoto(profilePhotoDataUrl) {
  return typeof profilePhotoDataUrl === "string" && profilePhotoDataUrl.trim().length > 0;
}

function hasProfileBanner(profileBannerDataUrl) {
  return typeof profileBannerDataUrl === "string" && profileBannerDataUrl.trim().length > 0;
}

function SettingsGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path
        strokeLinejoin="round"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.25 22 8.85 18.8a6.95 6.95 0 0 1-.687-.288 7.742 7.742 0 0 1-.663-.362L4.55 19.4 2 15l2.55-1.95a4.292 4.292 0 0 1-.05-.538v-1.024c0-.125.017-.305.05-.538L2 9l2.55-4.4L7.5 5.85c.213-.15.434-.271.663-.363A6.95 6.95 0 0 1 8.85 5.2L9.25 2h5.5l.4 3.2c.24.08.469.176.688.287.228.092.449.213.662.363l2.95-1.25L22 9l-2.55 1.95c.033.233.05.413.05.538v1.024a4.3 4.3 0 0 1-.05.538L22 15l-2.55 4.4-2.95-1.25a7.742 7.742 0 0 1-.662.362c-.22.112-.448.208-.688.288l-.4 3.2h-5.5ZM12 15.5c.968 0 1.793-.34 2.475-1.025A3.37 3.37 0 0 0 15.5 12c0-.967-.34-1.792-1.025-2.475A3.37 3.37 0 0 0 12 8.5c-.967 0-1.792.342-2.475 1.025A3.37 3.37 0 0 0 8.5 12c0 .968.342 1.793 1.025 2.475A3.37 3.37 0 0 0 12 15.5Z"
      />
    </svg>
  );
}

function ControlPanelGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7.5h16M4 16.5h16" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 4v7M16 13v7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 10.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM16 15.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
    </svg>
  );
}

function WalletGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 7.5A2.5 2.5 0 0 1 5.5 5h11A2.5 2.5 0 0 1 19 7.5V9h1a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 16.5v-9Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 13.5h3" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 5V3.75A1.75 1.75 0 0 1 7.75 2h8.5" />
    </svg>
  );
}

function SectionGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 7.5h14M5 12h14M5 16.5h10" />
    </svg>
  );
}

function CakeGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V3.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 5.5c0 .8.6 1.5 1.5 1.5s1.5-.7 1.5-1.5S12.9 4 12 4s-1.5.7-1.5 1.5Z" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 11.5c1.2 1 2.2 1 3.4 0 1.2-1 2.2-1 3.4 0 1.2 1 2.2 1 3.4 0 1.2-1 2.2-1 3.4 0 1.2 1 2.2 1 3.4 0V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6.5Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 11.5V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.5" />
    </svg>
  );
}

function JoinedGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 3v3M17 3v3M4 9h16" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5.5 5.5h13A1.5 1.5 0 0 1 20 7v11.5A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5V7a1.5 1.5 0 0 1 1.5-1.5Z"
      />
    </svg>
  );
}

function ShieldGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3.5c2.8 1.7 5.4 2.5 8 2.5v5.2c0 4.6-3 7.8-8 9.8-5-2-8-5.2-8-9.8V6c2.6 0 5.2-.8 8-2.5Z"
      />
    </svg>
  );
}

function WorkspaceGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16v10H4z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 4h8M9 10h6M9 14h3" />
    </svg>
  );
}

export function ProfilePage() {
  const { session } = useAuth();
  const profileMediaQuery = useOwnProfileMediaQuery(session?.userId, Boolean(session));
  const roleCodes = session?.roleCodes ?? [];
  const isAdminProfile = roleCodes.includes("ADMIN");
  const showAdminProfileUi = isAdminProfile && !isAdminViewingAsUser(isAdminProfile);
  const profilePhotoDataUrl = profileMediaQuery.data?.profilePhotoDataUrl ?? null;
  const profileBannerDataUrl = profileMediaQuery.data?.profileBannerDataUrl ?? null;
  const profileStatusText = session?.profileStatusText ?? "";
  const fullName = session?.fullName ?? "Usuario autenticado";
  const email = session?.email ?? "Sin correo disponible";

  usePageMetadata({
    title: "Perfil",
    description: showAdminProfileUi
      ? "Perfil administrativo con dashboard y accesos al control de la app."
      : "Perfil del usuario con cabecera visual, datos personales y accesos directos."
  });

  return (
    <section className="profile-screen" aria-labelledby="profile-page-title">
      <h1 id="profile-page-title" className="sr-only">
        Perfil
      </h1>

      <section className="profile-hero">
        <div className="profile-hero-banner">
          {hasProfileBanner(profileBannerDataUrl) ? (
            <img
              className="profile-hero-banner-image"
              src={profileBannerDataUrl}
              alt={`Banner de perfil de ${fullName}`}
            />
          ) : (
            <div className="profile-hero-banner-fallback" aria-hidden="true" />
          )}

          <div className="profile-hero-banner-actions" aria-label="Accesos de perfil">
            {showAdminProfileUi ? (
              <Link className="profile-hero-action" to="/panel/admin" aria-label="Abrir panel de control">
                <ControlPanelGlyph />
              </Link>
            ) : (
              <Link className="profile-hero-action" to="/wallet" aria-label="Abrir wallet">
                <WalletGlyph />
              </Link>
            )}
            <Link className="profile-hero-action" to="/perfil/ajustes" aria-label="Abrir ajustes">
              <SettingsGlyph />
            </Link>
          </div>
        </div>

        <div className="profile-hero-body">
          <div className="profile-hero-row">
            <div className="profile-hero-avatar-shell">
              {hasProfilePhoto(profilePhotoDataUrl) ? (
                <img className="profile-hero-avatar" src={profilePhotoDataUrl} alt={`Foto de perfil de ${fullName}`} />
              ) : (
                <InitialsAvatar className="profile-hero-avatar profile-avatar-token" fullName={fullName} />
              )}
            </div>
          </div>

          <div className="profile-hero-copy">
            <h2 className="profile-hero-name">{fullName}</h2>
            <p className="profile-hero-email">{email}</p>
          </div>

          {profileStatusText ? <p className="profile-hero-status">{profileStatusText}</p> : null}

          <dl
            className="profile-infogram-grid"
            aria-label={showAdminProfileUi ? "Informacion administrativa" : "Informacion del perfil"}
          >
            {showAdminProfileUi ? (
              <>
                <div className="profile-infogram">
                  <span className="profile-infogram-icon" aria-hidden="true">
                    <ShieldGlyph />
                  </span>
                  <div>
                    <dt>Rol principal</dt>
                    <dd>Administracion</dd>
                  </div>
                </div>

                <div className="profile-infogram">
                  <span className="profile-infogram-icon" aria-hidden="true">
                    <WorkspaceGlyph />
                  </span>
                  <div>
                    <dt>Ambito</dt>
                    <dd>Gestion completa de la app</dd>
                  </div>
                </div>

                <div className="profile-infogram">
                  <span className="profile-infogram-icon" aria-hidden="true">
                    <JoinedGlyph />
                  </span>
                  <div>
                    <dt>Alta</dt>
                    <dd>{formatJoinDate(session?.joinedAt)}</dd>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="profile-infogram">
                  <span className="profile-infogram-icon" aria-hidden="true">
                    <SectionGlyph />
                  </span>
                  <div>
                    <dt>Seccion</dt>
                    <dd>{session?.section ? formatSectionLabel(session.section) : "Sin seccion"}</dd>
                  </div>
                </div>

                <div className="profile-infogram">
                  <span className="profile-infogram-icon" aria-hidden="true">
                    <CakeGlyph />
                  </span>
                  <div>
                    <dt>Fecha de nacimiento</dt>
                    <dd>{formatBirthDate(session?.birthDate)}</dd>
                  </div>
                </div>

                <div className="profile-infogram">
                  <span className="profile-infogram-icon" aria-hidden="true">
                    <JoinedGlyph />
                  </span>
                  <div>
                    <dt>Se unio</dt>
                    <dd>{formatJoinDate(session?.joinedAt)}</dd>
                  </div>
                </div>
              </>
            )}
          </dl>
        </div>
      </section>

      {showAdminProfileUi ? (
        <AdminProfileDashboardSection />
      ) : (
        <ConnectedMemberProfileSections
          coinBalance={Number(session?.coinBalance ?? 0)}
          userId={session?.userId ?? null}
        />
      )}
    </section>
  );
}
