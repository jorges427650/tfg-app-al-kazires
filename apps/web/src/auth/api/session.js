/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/api/session.js
 * Modulo principal: src/auth
 * Rol del fichero: Archivo de soporte del dominio auth frontend. Participa en la implementacion actual de session.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/api/fetchJson.js
 *
 * Puntos de entrada / bloques principales:
 * - fetchCurrentSession()
 * - loginWithPassword()
 * - setupPassword()
 * - requestPasswordReset()
 * - resetPassword()
 * - logout()
 * - updateOwnProfile()
 * - fetchOwnProfileMedia()
 * - fetchOwnProfileActivity()
 * - fetchOwnWallet()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { fetchJson } from "../../shared/api/fetchJson.js";

export async function fetchCurrentSession() {
  return fetchJson("/auth/session", {}, "No se pudo recuperar la sesión actual.");
}

export async function loginWithPassword(payload) {
  return fetchJson(
    "/auth/login/password",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    "No se pudo iniciar sesión."
  );
}

export async function setupPassword(payload) {
  return fetchJson(
    "/auth/password/setup",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    "No se pudo activar la cuenta."
  );
}

export async function requestPasswordReset(payload) {
  return fetchJson(
    "/auth/password/reset/request",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    "No se pudo solicitar la recuperación de contraseña."
  );
}

export async function resetPassword(payload) {
  return fetchJson(
    "/auth/password/reset/complete",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    "No se pudo restablecer la contraseña."
  );
}

export async function logout() {
  return fetchJson(
    "/auth/logout",
    {
      method: "POST",
    },
    "No se pudo cerrar la sesión."
  );
}

export async function updateOwnProfile(payload) {
  return fetchJson(
    "/auth/me/profile",
    {
      method: "PATCH",
      body: JSON.stringify(payload)
    },
    "No se pudo actualizar el perfil."
  );
}

export async function fetchOwnProfileMedia() {
  const result = await fetchJson(
    "/auth/me/profile-media",
    {},
    "No se pudo recuperar la media del perfil."
  );

  return (
    result.data?.profileMedia ?? {
      profilePhotoDataUrl: null,
      profileBannerDataUrl: null
    }
  );
}

export async function fetchOwnProfileActivity() {
  const result = await fetchJson(
    "/auth/me/activity",
    {},
    "No se pudo recuperar la actividad del perfil."
  );

  return (
    result.data?.activity ?? {
      items: []
    }
  );
}

export async function fetchOwnWallet() {
  const result = await fetchJson(
    "/auth/me/wallet",
    {},
    "No se pudo recuperar la wallet."
  );

  return (
    result.data?.wallet ?? {
      coinBalance: 0,
      entries: []
    }
  );
}

export async function updateOwnNotificationPreferences(payload) {
  return fetchJson(
    "/auth/me/preferences",
    {
      method: "PATCH",
      body: JSON.stringify(payload)
    },
    "No se pudieron actualizar las preferencias de notificaciones."
  );
}

export async function changeOwnPassword(payload) {
  return fetchJson(
    "/auth/password/change",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    "No se pudo actualizar la contraseña."
  );
}

export async function listOwnSessions() {
  const result = await fetchJson(
    "/auth/me/sessions",
    {},
    "No se pudieron recuperar las sesiones abiertas."
  );

  return {
    items: result.data?.items ?? []
  };
}

export async function revokeOwnSession(sessionId) {
  return fetchJson(
    `/auth/me/sessions/${sessionId}`,
    {
      method: "DELETE"
    },
    "No se pudo cerrar la sesión seleccionada."
  );
}

export async function revokeOtherOwnSessions() {
  return fetchJson(
    "/auth/me/sessions/revoke-others",
    {
      method: "POST"
    },
    "No se pudieron cerrar el resto de sesiones."
  );
}

export async function requestSignupPin(payload) {
  return fetchJson(
    "/auth/signup/request-pin",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    "No se pudo enviar el PIN de verificación."
  );
}

export async function verifySignupPin(payload) {
  return fetchJson(
    "/auth/signup/verify-pin",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    "No se pudo verificar el PIN."
  );
}
