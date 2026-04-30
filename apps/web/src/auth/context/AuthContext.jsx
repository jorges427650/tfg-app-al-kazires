/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/context/AuthContext.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Contexto React principal de autenticacion. Hidrata la sesion actual y expone acciones de login, alta, reset, perfil propio y cierre de sesion.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/api/session.js
 * - apps/web/src/auth/authPolicy.js
 *
 * Puntos de entrada / bloques principales:
 * - AuthProvider()
 * - useAuth()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  changeOwnPassword as changeOwnPasswordRequest,
  fetchCurrentSession,
  loginWithPassword,
  logout,
  requestPasswordReset as requestPasswordResetEmail,
  resetPassword,
  requestSignupPin,
  setupPassword,
  updateOwnNotificationPreferences as updateOwnNotificationPreferencesRequest,
  updateOwnProfile as updateOwnProfileRequest,
  verifySignupPin
} from "../api/session.js";
import { isGroupEmail } from "../authPolicy.js";

const AuthContext = createContext(null);
const SESSION_HEARTBEAT_INTERVAL_MS = 60_000;

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function hydrateSession() {
      try {
        const result = await fetchCurrentSession();

        if (isMounted) {
          setSession(result.data.session);
        }
      } catch {
        if (isMounted) {
          setSession(null);
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    }

    hydrateSession();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!session?.userId) {
      return undefined;
    }

    let isMounted = true;

    async function refreshVisibleSessionHeartbeat() {
      if (document.visibilityState !== "visible") {
        return;
      }

      try {
        const result = await fetchCurrentSession();

        if (isMounted) {
          setSession(result.data.session);
        }
      } catch {
        // A heartbeat should never interrupt someone because of a transient network blip.
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        void refreshVisibleSessionHeartbeat();
      }
    }

    const heartbeatId = window.setInterval(
      refreshVisibleSessionHeartbeat,
      SESSION_HEARTBEAT_INTERVAL_MS
    );
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      window.clearInterval(heartbeatId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [session?.userId]);

  // This memoized object is the public auth contract consumed by pages, forms,
  // guards and admin tools across the SPA.
  const value = useMemo(
    () => ({
      isInitializing,
      isAuthenticated: Boolean(session),
      session,
      async refreshSession() {
        const result = await fetchCurrentSession();
        const nextSession = result.data.session;
        setSession(nextSession);
        return nextSession;
      },
      async signInWithPassword(formValues) {
        try {
          if (!isGroupEmail(formValues.email)) {
            return {
              ok: false,
            message: "Solo se permiten correos del grupo terminados en @al-kazires.org."
            };
          }

          const result = await loginWithPassword({
            email: formValues.email,
            password: formValues.password,
            rememberMe: Boolean(formValues.rememberMe)
          });

          queryClient.removeQueries();
          setSession(result.data.session);
          return { ok: true, message: result.message };
        } catch (error) {
          return {
            ok: false,
            message: error instanceof Error ? error.message : "No se pudo iniciar sesión."
          };
        }
      },
      async requestPasswordReset(formValues) {
        try {
          if (!isGroupEmail(formValues?.email)) {
            return {
              ok: false,
              message: "La recuperación solo está disponible para correos @al-kazires.org."
            };
          }

          const result = await requestPasswordResetEmail({
            email: formValues.email
          });

          return {
            ok: true,
            message: result.message
          };
        } catch (error) {
          return {
            ok: false,
            message:
              error instanceof Error
                ? error.message
                : "No se pudo solicitar la recuperación de contraseña."
          };
        }
      },
      async requestEmailSignupPin(formValues) {
        try {
          if (!isGroupEmail(formValues.email)) {
            return {
              ok: false,
              message: "Solo se permiten correos del grupo terminados en @al-kazires.org."
            };
          }

          const result = await requestSignupPin(formValues);
          return {
            ok: true,
            message: result.message,
            data: result.data
          };
        } catch (error) {
          return {
            ok: false,
            message: error instanceof Error ? error.message : "No se pudo enviar el PIN de verificación.",
            fieldErrors: error?.fieldErrors ?? {}
          };
        }
      },
      async verifyEmailSignupPin(formValues) {
        try {
          const result = await verifySignupPin(formValues);
          queryClient.removeQueries();
          setSession(result.data.session);
          return {
            ok: true,
            message: result.message,
            data: result.data
          };
        } catch (error) {
          return {
            ok: false,
            message: error instanceof Error ? error.message : "No se pudo verificar el PIN.",
            fieldErrors: error?.fieldErrors ?? {}
          };
        }
      },
      async completePasswordSetup(formValues) {
        const result = await setupPassword(formValues);
        queryClient.removeQueries();
        setSession(result.data.session);
        return result;
      },
      async completePasswordReset(formValues) {
        const result = await resetPassword(formValues);
        queryClient.removeQueries();
        setSession(result.data.session);
        return result;
      },
      async signOut() {
        try {
          await logout();
        } finally {
          queryClient.removeQueries();
          setSession(null);
        }
      },
      async updateOwnProfile(updates) {
        try {
          const result = await updateOwnProfileRequest(updates);
          setSession(result.data.session);
          return { ok: true, message: result.message, data: result.data };
        } catch (error) {
          return {
            ok: false,
            message: error instanceof Error ? error.message : "No se pudo actualizar el perfil."
          };
        }
      },
      async updateOwnNotificationPreferences(updates) {
        try {
          const result = await updateOwnNotificationPreferencesRequest(updates);
          setSession(result.data.session);
          return { ok: true, message: result.message };
        } catch (error) {
          return {
            ok: false,
            message:
              error instanceof Error
                ? error.message
                : "No se pudieron actualizar las preferencias de notificaciones."
          };
        }
      },
      async changeOwnPassword(formValues) {
        try {
          const result = await changeOwnPasswordRequest(formValues);
          return {
            ok: true,
            message: result.message,
            data: result.data
          };
        } catch (error) {
          return {
            ok: false,
            message: error instanceof Error ? error.message : "No se pudo actualizar la contraseña.",
            fieldErrors: error?.fieldErrors ?? {}
          };
        }
      }
    }),
    [isInitializing, queryClient, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
