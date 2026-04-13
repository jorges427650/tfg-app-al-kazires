/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/settings/pages/SettingsPage.jsx
 * Modulo principal: src/settings
 * Rol del fichero: Pantalla React del dominio settings frontend. Presenta la ruta o vista operativa asociada a settings page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/components/ProfileBannerCropper.jsx
 * - apps/web/src/auth/components/ProfilePhotoCropper.jsx
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/auth/hooks/useOwnProfileMediaQuery.js
 * - apps/web/src/auth/api/session.js
 * - apps/web/src/auth/authPolicy.js
 * - apps/web/src/auth/utils/profileBanner.js
 * - apps/web/src/auth/utils/profilePhoto.js
 *
 * Puntos de entrada / bloques principales:
 * - SettingsPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ProfileBannerCropper } from "../../auth/components/ProfileBannerCropper.jsx";
import { ProfilePhotoCropper } from "../../auth/components/ProfilePhotoCropper.jsx";
import { useAuth } from "../../auth/context/AuthContext.jsx";
import { useOwnProfileMediaQuery } from "../../auth/hooks/useOwnProfileMediaQuery.js";
import {
  listOwnSessions,
  revokeOtherOwnSessions,
  revokeOwnSession
} from "../../auth/api/session.js";
import { PROFILE_BANNER_ACCEPT, PROFILE_PHOTO_ACCEPT } from "../../auth/authPolicy.js";
import { validateProfileBannerFile } from "../../auth/utils/profileBanner.js";
import { validateProfilePhotoFile } from "../../auth/utils/profilePhoto.js";
import { InitialsAvatar } from "../../shared/components/InitialsAvatar.jsx";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";
import { usePageMetadata } from "../../shared/hooks/usePageMetadata.js";
import { readFileAsDataUrl } from "../../shared/utils/imageEncoding.js";
import { formatSessionDateTime, formatSessionDeviceLabel } from "../sessionPresentation.js";

function ChevronLeftGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 5 8 12l7 7"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BannerUploadGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 16V8m0 0-3 3m3-3 3 3M5 16.5v.5A2 2 0 0 0 7 19h10a2 2 0 0 0 2-2v-.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m7 7 10 10M17 7 7 17"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function normalizeProfileStatusText(value) {
  return String(value ?? "").trim();
}

function useAutoDismissSuccessNotice(notice, setNotice, delay = 2600) {
  useEffect(() => {
    if (!notice || notice.tone !== "success") {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setNotice(null);
    }, delay);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [delay, notice, setNotice]);
}

function formatSessionExpiry(expiresAt) {
  if (!expiresAt) {
    return "Sin fecha disponible";
  }

  const date = new Date(expiresAt);

  if (Number.isNaN(date.getTime())) {
    return "Sin fecha válida";
  }

  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

const defaultNotificationPreferences = {
  notificationsEmailEnabled: true,
  notificationsEventUpdatesEnabled: true,
  notificationsMerchUpdatesEnabled: false
};

const defaultPasswordDraft = {
  currentPassword: "",
  nextPassword: "",
  confirmNextPassword: "",
  revokeOtherSessions: true
};

export function SettingsPage() {
  const {
    session,
    signOut,
    updateOwnNotificationPreferences,
    updateOwnProfile,
    changeOwnPassword
  } = useAuth();
  const queryClient = useQueryClient();
  const profileMediaQuery = useOwnProfileMediaQuery(session?.userId, Boolean(session));
  const profilePhotoDataUrl = profileMediaQuery.data?.profilePhotoDataUrl ?? null;
  const profileBannerDataUrl = profileMediaQuery.data?.profileBannerDataUrl ?? null;
  const profileStatusText = session?.profileStatusText ?? "";
  const [cropSource, setCropSource] = useState(null);
  const [bannerCropSource, setBannerCropSource] = useState(null);
  const [photoError, setPhotoError] = useState("");
  const [bannerError, setBannerError] = useState("");
  const [statusDraft, setStatusDraft] = useState(profileStatusText);
  const [profileNotice, setProfileNotice] = useState(null);
  const [notificationNotice, setNotificationNotice] = useState(null);
  const [passwordNotice, setPasswordNotice] = useState(null);
  const [sessionNotice, setSessionNotice] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [notificationDraft, setNotificationDraft] = useState(defaultNotificationPreferences);
  const [passwordDraft, setPasswordDraft] = useState(defaultPasswordDraft);
  const [passwordFieldErrors, setPasswordFieldErrors] = useState({});
  const statusAutosaveFailedValueRef = useRef(null);
  const bannerFileInputRef = useRef(null);
  const photoFileInputRef = useRef(null);
  const normalizedSavedStatusText = normalizeProfileStatusText(profileStatusText);
  const normalizedDraftStatusText = normalizeProfileStatusText(statusDraft);

  const sessionsQuery = useQuery({
    queryKey: ["own-sessions"],
    queryFn: listOwnSessions,
    staleTime: 15_000,
    refetchInterval: 30_000
  });

  const revokeSessionMutation = useMutation({
    mutationFn: revokeOwnSession,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["own-sessions"]
      });
    }
  });

  const revokeOtherSessionsMutation = useMutation({
    mutationFn: revokeOtherOwnSessions,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["own-sessions"]
      });
    }
  });

  useEffect(() => {
    return () => {
      if (cropSource?.startsWith("blob:")) {
        URL.revokeObjectURL(cropSource);
      }
    };
  }, [cropSource]);

  useEffect(() => {
    return () => {
      if (bannerCropSource?.startsWith("blob:")) {
        URL.revokeObjectURL(bannerCropSource);
      }
    };
  }, [bannerCropSource]);

  useEffect(() => {
    setStatusDraft(profileStatusText);
  }, [profileStatusText]);

  useEffect(() => {
    setNotificationDraft(session?.notificationPreferences ?? defaultNotificationPreferences);
  }, [session?.notificationPreferences]);

  usePageMetadata({
    title: "Ajustes",
    description: "Configuración de la cuenta y de la sesión, accesible desde el perfil."
  });

  useAutoDismissSuccessNotice(profileNotice, setProfileNotice);
  useAutoDismissSuccessNotice(notificationNotice, setNotificationNotice);
  useAutoDismissSuccessNotice(passwordNotice, setPasswordNotice);
  useAutoDismissSuccessNotice(sessionNotice, setSessionNotice);

  useEffect(() => {
    if (!session || cropSource || bannerCropSource || isSavingProfile) {
      return undefined;
    }

    if (normalizedDraftStatusText === normalizedSavedStatusText) {
      statusAutosaveFailedValueRef.current = null;
      return undefined;
    }

    if (statusAutosaveFailedValueRef.current === normalizedDraftStatusText) {
      return undefined;
    }

    const timeoutId = window.setTimeout(async () => {
      const didSave = await persistProfile(
        {
          profileStatusText: statusDraft
        },
        {
          showSuccessNotice: false
        }
      );

      if (!didSave) {
        statusAutosaveFailedValueRef.current = normalizedDraftStatusText;
        return;
      }

      statusAutosaveFailedValueRef.current = null;
    }, 700);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    bannerCropSource,
    cropSource,
    isSavingProfile,
    normalizedDraftStatusText,
    normalizedSavedStatusText,
    session,
    statusDraft
  ]);

  async function handlePhotoSelection(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    const validationMessage = validateProfilePhotoFile(file);

    if (validationMessage) {
      setPhotoError(validationMessage);
      setBannerError("");
      setProfileNotice(null);
      return;
    }

    setPhotoError("");
    setBannerError("");
    setProfileNotice(null);

    try {
      const nextCropSource = await readFileAsDataUrl(file);
      setCropSource(nextCropSource);
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "No se ha podido preparar la foto.");
    }
  }

  function handleCropCancel() {
    setCropSource(null);
  }

  function handleBannerCropCancel() {
    setBannerCropSource(null);
  }

  async function persistProfile(updates = {}, options = {}) {
    const { showSuccessNotice = true } = options;

    setIsSavingProfile(true);
    setPhotoError("");
    setBannerError("");

    if (showSuccessNotice || profileNotice?.tone === "success") {
      setProfileNotice(null);
    }

    try {
      const result = await updateOwnProfile(updates);

      if (result.ok && result.data?.profileMedia) {
        queryClient.setQueryData(["own-profile-media", session?.userId ?? "anonymous"], result.data.profileMedia);
      }

      if (!result.ok || showSuccessNotice) {
        setProfileNotice({
          tone: result.ok ? "success" : "warning",
          message: result.message
        });
      }

      return result.ok;
    } catch (error) {
      setProfileNotice({
        tone: "warning",
        message: error instanceof Error ? error.message : "No se pudo actualizar el perfil."
      });
      return false;
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleCropConfirm(nextProfilePhotoDataUrl) {
    const didSave = await persistProfile({
      profilePhotoDataUrl: nextProfilePhotoDataUrl
    });

    if (didSave) {
      setCropSource(null);
    }
  }

  async function handleRemovePhoto() {
    await persistProfile({
      profilePhotoDataUrl: null
    });
  }

  function openPhotoPicker() {
    photoFileInputRef.current?.click();
  }

  async function handleBannerSelection(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    const validationMessage = validateProfileBannerFile(file);

    if (validationMessage) {
      setBannerError(validationMessage);
      setPhotoError("");
      setProfileNotice(null);
      return;
    }

    setPhotoError("");
    setBannerError("");
    setProfileNotice(null);

    try {
      const nextBannerCropSource = await readFileAsDataUrl(file);
      setBannerCropSource(nextBannerCropSource);
    } catch (error) {
      setBannerError(error instanceof Error ? error.message : "No se ha podido preparar el banner.");
    }
  }

  async function handleBannerCropConfirm(nextProfileBannerDataUrl) {
    const didSave = await persistProfile({
      profileBannerDataUrl: nextProfileBannerDataUrl
    });

    if (didSave) {
      setBannerCropSource(null);
    }
  }

  async function handleRemoveBanner() {
    await persistProfile({
      profileBannerDataUrl: null
    });
  }

  function openBannerPicker() {
    bannerFileInputRef.current?.click();
  }

  function handleNotificationToggle(fieldName) {
    setNotificationDraft((currentDraft) => ({
      ...currentDraft,
      [fieldName]: !currentDraft[fieldName]
    }));
  }

  async function handleNotificationSubmit(event) {
    event.preventDefault();
    setNotificationNotice(null);

    const result = await updateOwnNotificationPreferences(notificationDraft);

    setNotificationNotice({
      tone: result.ok ? "success" : "warning",
      message: result.message
    });
  }

  function handlePasswordChange(fieldName, value) {
    setPasswordDraft((currentDraft) => ({
      ...currentDraft,
      [fieldName]: value
    }));

    setPasswordFieldErrors((currentErrors) => ({
      ...currentErrors,
      [fieldName]: undefined
    }));
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordNotice(null);
    setPasswordFieldErrors({});

    const result = await changeOwnPassword(passwordDraft);

    if (!result.ok) {
      setPasswordFieldErrors(result.fieldErrors ?? {});
      setPasswordNotice({
        tone: "warning",
        message: result.message
      });
      return;
    }

    setPasswordDraft(defaultPasswordDraft);
    setPasswordNotice({
      tone: "success",
      message: result.message
    });
    await queryClient.invalidateQueries({
      queryKey: ["own-sessions"]
    });
  }

  async function handleRevokeSession(sessionId) {
    setSessionNotice(null);

    try {
      const result = await revokeSessionMutation.mutateAsync(sessionId);
      setSessionNotice({
        tone: "success",
        message: result.message
      });
    } catch (error) {
      setSessionNotice({
        tone: "warning",
        message: error instanceof Error ? error.message : "No se pudo cerrar la sesión seleccionada."
      });
    }
  }

  async function handleRevokeOtherSessions() {
    setSessionNotice(null);

    try {
      const result = await revokeOtherSessionsMutation.mutateAsync();
      setSessionNotice({
        tone: "success",
        message: result.message
      });
    } catch (error) {
      setSessionNotice({
        tone: "warning",
        message: error instanceof Error ? error.message : "No se pudieron cerrar el resto de sesiones."
      });
    }
  }

  const openSessions = sessionsQuery.data?.items ?? [];
  const hasOtherSessions = openSessions.some((sessionItem) => !sessionItem.isCurrent);
  const bannerUploadDescribedBy = ["settings-banner-help", bannerError ? "settings-banner-error" : null]
    .filter(Boolean)
    .join(" ") || undefined;
  const photoUploadDescribedBy = ["settings-photo-help", photoError ? "settings-photo-error" : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <section className="settings-screen" aria-labelledby="settings-page-title">
      <header className="settings-header">
        <Link className="events-back-link settings-back-link" to="/perfil">
          <ChevronLeftGlyph />
          <span>Volver al perfil</span>
        </Link>
        <div className="settings-header-row">
          <h1 id="settings-page-title">Ajustes</h1>
          <div className="settings-link-row">
            <Link className="button button-secondary" to="/wallet">
              Abrir wallet
            </Link>
            <button className="button button-secondary" type="button" onClick={() => signOut()}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <div className="settings-section-grid">
        <section className="settings-section">
          <p className="eyebrow">Perfil</p>
          <h2>Banner, foto y frase</h2>

          {profileNotice ? <StatusNotice tone={profileNotice.tone}>{profileNotice.message}</StatusNotice> : null}

          <div className="profile-banner-editor">
            <div className="profile-banner-preview-shell">
              {profileBannerDataUrl ? (
                <img
                  className="profile-banner-preview-image"
                  src={profileBannerDataUrl}
                  alt={`Banner de perfil de ${session?.fullName ?? "usuario"}`}
                />
              ) : (
                <div className="profile-banner-preview-fallback" aria-hidden="true" />
              )}

              <div className="profile-banner-preview-avatar">
                {profilePhotoDataUrl ? (
                  <img
                    className="profile-avatar-image"
                    src={profilePhotoDataUrl}
                    alt={`Foto de perfil de ${session?.fullName ?? "usuario"}`}
                  />
                ) : (
                  <InitialsAvatar className="profile-avatar-token" fullName={session?.fullName} />
                )}
              </div>

              <div className="profile-banner-preview-controls">
                {profileBannerDataUrl ? (
                  <button
                    className="profile-banner-delete-button"
                    type="button"
                    onClick={handleRemoveBanner}
                    disabled={isSavingProfile}
                    aria-label={isSavingProfile ? "Eliminando banner" : "Eliminar banner"}
                  >
                    <CloseGlyph />
                  </button>
                ) : null}

                <button
                  className="profile-banner-upload-button"
                  type="button"
                  onClick={openBannerPicker}
                  aria-describedby={bannerUploadDescribedBy}
                  disabled={isSavingProfile}
                >
                  <BannerUploadGlyph />
                  <span>{profileBannerDataUrl ? "Cambiar banner" : "Subir banner"}</span>
                </button>
                <input
                  ref={bannerFileInputRef}
                  id="settings-banner-file"
                  className="sr-only"
                  type="file"
                  accept={PROFILE_BANNER_ACCEPT}
                  onChange={handleBannerSelection}
                  disabled={isSavingProfile}
                  tabIndex={-1}
                />
              </div>
            </div>
          </div>

          <div className="app-link-stack">
            <button
              className="button button-secondary"
              type="button"
              onClick={openPhotoPicker}
              aria-describedby={photoUploadDescribedBy}
              disabled={isSavingProfile}
            >
              {profilePhotoDataUrl ? "Cambiar foto" : "Subir foto"}
            </button>
            <input
              ref={photoFileInputRef}
              id="settings-profile-photo-file"
              className="sr-only"
              type="file"
              accept={PROFILE_PHOTO_ACCEPT}
              onChange={handlePhotoSelection}
              disabled={isSavingProfile}
              tabIndex={-1}
            />
            {profilePhotoDataUrl ? (
              <button
                className="button button-secondary"
                type="button"
                onClick={handleRemovePhoto}
                disabled={isSavingProfile}
              >
                {isSavingProfile ? "Guardando..." : "Quitar foto"}
              </button>
            ) : null}
          </div>

          <div className="app-link-stack">
            <div className="field-group">
              <label className="field-label" htmlFor="settings-profile-status">
                Frase de perfil
              </label>
              <p className="app-section-copy">Se guarda automáticamente al escribir.</p>
              <div className="field-shell field-shell-textarea">
                <textarea
                  id="settings-profile-status"
                  className="field-input field-input-plain field-textarea"
                  value={statusDraft}
                  maxLength={160}
                  onChange={(event) => setStatusDraft(event.target.value)}
                  placeholder="Escribe una frase corta para tu perfil"
                />
              </div>
              <div className="settings-field-meta" aria-live="polite">
                <span>{statusDraft.trim().length}/160</span>
                {isSavingProfile && normalizedDraftStatusText !== normalizedSavedStatusText ? (
                  <span>Guardando...</span>
                ) : null}
              </div>
            </div>
          </div>
 
          <p id="settings-photo-help" className="sr-only">
            Sube una foto de perfil en formato JPG, PNG o WebP.
          </p>
          <p id="settings-banner-help" className="sr-only">
            Sube un banner panoramico en formato JPG, PNG o WebP.
          </p>
          {photoError ? (
            <p id="settings-photo-error" className="field-error">
              {photoError}
            </p>
          ) : null}
          {bannerError ? (
            <p id="settings-banner-error" className="field-error">
              {bannerError}
            </p>
          ) : null}
        </section>
 
        <section className="settings-section">
          <p className="eyebrow">Seguridad</p>
          <h2>Cambiar contraseña</h2>

          {passwordNotice ? <StatusNotice tone={passwordNotice.tone}>{passwordNotice.message}</StatusNotice> : null}

          <form className="app-link-stack" onSubmit={handlePasswordSubmit}>
            <div className="field-group">
              <label className="field-label" htmlFor="settings-current-password">
                Contraseña actual
              </label>
              <div className="field-shell">
                <input
                  id="settings-current-password"
                  className="field-input field-input-plain"
                  type="password"
                  autoComplete="current-password"
                  value={passwordDraft.currentPassword}
                  onChange={(event) => handlePasswordChange("currentPassword", event.target.value)}
                />
              </div>
              {passwordFieldErrors.currentPassword?.[0] ? (
                <p className="field-error">{passwordFieldErrors.currentPassword[0]}</p>
              ) : null}
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="settings-next-password">
                Nueva contraseña
              </label>
              <div className="field-shell">
                <input
                  id="settings-next-password"
                  className="field-input field-input-plain"
                  type="password"
                  autoComplete="new-password"
                  value={passwordDraft.nextPassword}
                  onChange={(event) => handlePasswordChange("nextPassword", event.target.value)}
                />
              </div>
              {passwordFieldErrors.nextPassword?.[0] ? (
                <p className="field-error">{passwordFieldErrors.nextPassword[0]}</p>
              ) : null}
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="settings-confirm-next-password">
                Repite la nueva contraseña
              </label>
              <div className="field-shell">
                <input
                  id="settings-confirm-next-password"
                  className="field-input field-input-plain"
                  type="password"
                  autoComplete="new-password"
                  value={passwordDraft.confirmNextPassword}
                  onChange={(event) => handlePasswordChange("confirmNextPassword", event.target.value)}
                />
              </div>
              {passwordFieldErrors.confirmNextPassword?.[0] ? (
                <p className="field-error">{passwordFieldErrors.confirmNextPassword[0]}</p>
              ) : null}
            </div>

            <label className="checkbox-row checkbox-row-block">
              <input
                type="checkbox"
                checked={passwordDraft.revokeOtherSessions}
                onChange={(event) => handlePasswordChange("revokeOtherSessions", event.target.checked)}
              />
              <span>Cerrar el resto de dispositivos al guardar la nueva contraseña</span>
            </label>

            <div className="action-row">
              <button className="button button-primary" type="submit">
                Guardar nueva contraseña
              </button>
            </div>
          </form>
        </section>

        <section className="settings-section">
          <p className="eyebrow">Notificaciones</p>
          <h2>Preferencias</h2>

          {notificationNotice ? (
            <StatusNotice tone={notificationNotice.tone}>{notificationNotice.message}</StatusNotice>
          ) : null}

          <form className="app-link-stack" onSubmit={handleNotificationSubmit}>
            <label className="checkbox-row checkbox-row-block">
              <input
                type="checkbox"
                checked={notificationDraft.notificationsEmailEnabled}
                onChange={() => handleNotificationToggle("notificationsEmailEnabled")}
              />
              <span>Recibir notificaciones por correo</span>
            </label>

            <label className="checkbox-row checkbox-row-block">
              <input
                type="checkbox"
                checked={notificationDraft.notificationsEventUpdatesEnabled}
                onChange={() => handleNotificationToggle("notificationsEventUpdatesEnabled")}
              />
              <span>Avisos de eventos, cambios de agenda y recordatorios</span>
            </label>

            <label className="checkbox-row checkbox-row-block">
              <input
                type="checkbox"
                checked={notificationDraft.notificationsMerchUpdatesEnabled}
                onChange={() => handleNotificationToggle("notificationsMerchUpdatesEnabled")}
              />
              <span>Avisos de tienda, stock y nuevas salidas</span>
            </label>

            <div className="action-row">
              <button className="button button-primary" type="submit">
                Guardar preferencias
              </button>
            </div>
          </form>
        </section>
      </div>

      <section className="settings-section">
        <div className="card-topline">
          <div>
            <p className="eyebrow">Dispositivos</p>
            <h2>Sesiones abiertas</h2>
          </div>
          <span className="tag">{openSessions.length} activas</span>
        </div>

        {sessionNotice ? <StatusNotice tone={sessionNotice.tone}>{sessionNotice.message}</StatusNotice> : null}

        <p className="app-section-copy">
          Aquí puedes revisar los dispositivos con sesión abierta y cerrar los que ya no uses.
        </p>

        <div className="action-row">
          <button className="button button-secondary" type="button" onClick={() => sessionsQuery.refetch()}>
            {sessionsQuery.isFetching ? "Actualizando..." : "Actualizar listado"}
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={handleRevokeOtherSessions}
            disabled={!hasOtherSessions || revokeOtherSessionsMutation.isPending}
          >
            {revokeOtherSessionsMutation.isPending ? "Cerrando..." : "Cerrar otros dispositivos"}
          </button>
        </div>

        {sessionsQuery.isLoading ? <p className="empty-state-copy">Cargando sesiones abiertas...</p> : null}

        {sessionsQuery.isError ? (
          <StatusNotice tone="warning">
            {sessionsQuery.error instanceof Error
              ? sessionsQuery.error.message
              : "No se pudieron recuperar las sesiones abiertas."}
          </StatusNotice>
        ) : null}

        {!sessionsQuery.isLoading && !openSessions.length ? (
          <div className="admin-empty-state">
            <p className="empty-state-title">No hay sesiones abiertas para mostrar</p>
            <p className="empty-state-copy">Cuando abras la app en más dispositivos, aparecerán aquí.</p>
          </div>
        ) : null}

        {!sessionsQuery.isLoading && openSessions.length ? (
          <div className="session-device-list">
            {openSessions.map((sessionItem) => (
              <article key={sessionItem.sessionId} className="session-device-card">
                <div className="card-topline">
                  <div>
                    <h3 className="session-device-title">
                      {formatSessionDeviceLabel(sessionItem.userAgent)}
                    </h3>
                    <p className="session-device-copy">
                      Última actividad: {formatSessionDateTime(sessionItem.lastSeenAt)}
                    </p>
                  </div>

                  {sessionItem.isCurrent ? <span className="tag">Este dispositivo</span> : null}
                </div>

                <dl className="app-section-meta">
                  <div>
                    <dt>Inicio de sesión</dt>
                    <dd>{formatSessionDateTime(sessionItem.createdAt)}</dd>
                  </div>
                  <div>
                    <dt>Caduca</dt>
                    <dd>{formatSessionExpiry(sessionItem.expiresAt)}</dd>
                  </div>
                  <div>
                    <dt>Recordarme</dt>
                    <dd>{sessionItem.rememberMe ? "Activado" : "Sesión temporal"}</dd>
                  </div>
                  <div>
                    <dt>IP</dt>
                    <dd>{sessionItem.ipAddress ?? "No disponible"}</dd>
                  </div>
                </dl>

                {!sessionItem.isCurrent ? (
                  <div className="action-row">
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => handleRevokeSession(sessionItem.sessionId)}
                      disabled={revokeSessionMutation.isPending}
                    >
                      {revokeSessionMutation.isPending ? "Cerrando..." : "Cerrar sesión"}
                    </button>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        ) : null}
      </section>

      <section className="settings-section">
        <p className="eyebrow">Legal</p>
        <h2>Privacidad y términos</h2>

        <div className="settings-link-row">
          <Link className="button button-secondary" to="/legal/privacidad">
            Privacidad
          </Link>
          <Link className="button button-secondary" to="/legal/terminos">
            Términos
          </Link>
          <Link className="button button-secondary" to="/legal/proteccion-datos">
            Protección de datos
          </Link>
        </div>
      </section>

      {cropSource ? (
        <ProfilePhotoCropper source={cropSource} onCancel={handleCropCancel} onConfirm={handleCropConfirm} />
      ) : null}
      {bannerCropSource ? (
        <ProfileBannerCropper
          source={bannerCropSource}
          onCancel={handleBannerCropCancel}
          onConfirm={handleBannerCropConfirm}
        />
      ) : null}
    </section>
  );
}
