/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/pages/PasswordSetupPage.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Pantalla React del dominio auth frontend. Presenta la ruta o vista operativa asociada a password setup page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/components/AuthFieldIcon.jsx
 * - apps/web/src/auth/context/AuthContext.jsx
 * - apps/web/src/app/navigationPersistence.js
 * - apps/web/src/shared/components/BrandMark.jsx
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePageMetadata.js
 *
 * Puntos de entrada / bloques principales:
 * - PasswordSetupPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthFieldIcon } from "../components/AuthFieldIcon.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { readLastAppPath } from "../../app/navigationPersistence.js";
import { BrandMark } from "../../shared/components/BrandMark.jsx";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";
import { usePageMetadata } from "../../shared/hooks/usePageMetadata.js";

const pageCopy = {
  activation: {
    eyebrow: "Primer acceso",
    title: "Configura tu contraseña",
    description:
      "Tu alta ya está aprobada. Define ahora la contraseña inicial para activar la cuenta y entrar en la app.",
    notice:
      "Este enlace es de un solo uso. Si falla o ha caducado, necesitaremos generar uno nuevo desde administración.",
    submitIdle: "Activar cuenta",
    submitPending: "Activando cuenta..."
  },
  reset: {
    eyebrow: "Recuperación segura",
    title: "Restablece tu contraseña",
    description:
      "Define una nueva contraseña para recuperar el acceso a tu cuenta y volver a entrar en la app.",
    notice:
      "Este enlace es temporal y de un solo uso. Si falla o ha caducado, solicita uno nuevo desde la pantalla de acceso.",
    submitIdle: "Restablecer contraseña",
    submitPending: "Restableciendo contraseña..."
  }
};

const TERMINAL_TOKEN_ERROR_CODES = new Set([
  "PASSWORD_SETUP_TOKEN_INVALID",
  "PASSWORD_SETUP_TOKEN_USED",
  "PASSWORD_SETUP_TOKEN_EXPIRED",
  "PASSWORD_SETUP_USER_NOT_FOUND",
  "PASSWORD_RESET_TOKEN_INVALID",
  "PASSWORD_RESET_TOKEN_USED",
  "PASSWORD_RESET_TOKEN_EXPIRED",
  "PASSWORD_RESET_USER_NOT_FOUND"
]);

function readHashToken(hash) {
  const normalizedHash = String(hash ?? "").replace(/^#/, "");

  if (!normalizedHash) {
    return "";
  }

  const params = new URLSearchParams(normalizedHash);
  const namedToken = params.get("token");

  if (namedToken) {
    return namedToken;
  }

  try {
    return decodeURIComponent(normalizedHash);
  } catch {
    return normalizedHash;
  }
}

export function PasswordSetupPage({ mode = "activation" }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { completePasswordSetup, completePasswordReset } = useAuth();
  const [status, setStatus] = useState(null);
  const [showPasswords, setShowPasswords] = useState(false);
  const isResetMode = mode === "reset";
  const copy = isResetMode ? pageCopy.reset : pageCopy.activation;
  const cleanPath = isResetMode ? "/recuperar" : "/activar";
  const urlToken = useMemo(() => readHashToken(location.hash), [location.hash]);
  const [activeToken, setActiveToken] = useState(() => readHashToken(location.hash));
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      password: "",
      confirmPassword: "",
      rememberMe: false
    }
  });
  const passwordValue = watch("password");

  usePageMetadata({
    title: isResetMode ? "Restablece tu contraseña" : "Configura tu contraseña",
    description: copy.description
  });

  useEffect(() => {
    if (!urlToken) {
      return;
    }

    setActiveToken(urlToken);
    setStatus(null);

    if (location.pathname !== cleanPath || location.hash) {
      navigate(cleanPath, { replace: true });
    }
  }, [cleanPath, location.hash, location.pathname, navigate, urlToken]);

  async function handlePasswordSetup(values) {
    if (!activeToken) {
        setStatus({
          tone: "warning",
          message: isResetMode
            ? "Este enlace ya no está disponible en esta pestaña. Solicita uno nuevo desde acceso."
            : "Este enlace ya no está disponible en esta pestaña. Solicita uno nuevo a administración."
        });
        return;
      }

    try {
      const action = isResetMode ? completePasswordReset : completePasswordSetup;

      await action({
        token: activeToken,
        password: values.password,
        confirmPassword: values.confirmPassword,
        rememberMe: values.rememberMe
      });

      setActiveToken("");
      navigate(readLastAppPath("/"), { replace: true });
    } catch (error) {
      if (error?.fieldErrors) {
        Object.entries(error.fieldErrors).forEach(([fieldName, fieldMessages]) => {
          if (fieldMessages?.length) {
            setError(fieldName, {
              type: "server",
              message: fieldMessages[0]
            });
          }
        });
      }

      if (TERMINAL_TOKEN_ERROR_CODES.has(error?.code)) {
        setActiveToken("");
      }

      setStatus({
        tone: "warning",
        message:
          error instanceof Error
              ? error.message
              : isResetMode
                ? "No se pudo restablecer la contraseña en este momento."
                : "No se pudo activar la cuenta en este momento."
      });
    }
  }

  return (
    <main className="auth-shell">
      <a className="skip-link" href="#password-form">
        Saltar al formulario
      </a>

      <section className="auth-card auth-card-simple auth-card-password" aria-labelledby="activation-title">
        <header className="auth-hero auth-hero-password">
          <div className="auth-hero-brand auth-hero-brand-password">
            <BrandMark />
            <div>
              <p className="auth-hero-title">Al-Kazires</p>
              <p className="auth-hero-claim">
                {isResetMode ? "Recuperación segura de acceso" : "Activación segura de cuenta"}
              </p>
            </div>
          </div>
        </header>

        <div className="auth-body auth-body-simple auth-body-password">
          <div className="auth-copy-block auth-copy-block-password">
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1 id="activation-title" className="auth-form-title">
              {copy.title}
            </h1>
            <p className="auth-form-copy">{copy.description}</p>
          </div>

          <StatusNotice tone="info">{copy.notice}</StatusNotice>

          {status ? <StatusNotice tone={status.tone}>{status.message}</StatusNotice> : null}

          {!activeToken ? (
            <StatusNotice tone="warning">
              {isResetMode
                ? "No tenemos un token válido en esta pestaña. Solicita un nuevo enlace de recuperación desde acceso."
                : "No tenemos un token válido en esta pestaña. Pide a administración que genere un nuevo enlace de activación."}
            </StatusNotice>
          ) : null}

          <form id="password-form" className="form-stack" onSubmit={handleSubmit(handlePasswordSetup)} noValidate>
            <div className="field-group">
              <label className="field-label" htmlFor="setup-password">
                Nueva contraseña
              </label>
              <div className="field-shell">
                <AuthFieldIcon kind="lock" />
                <input
                  id="setup-password"
                  className="field-input field-input-with-button"
                  type={showPasswords ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Crea una contraseña segura"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "setup-password-error" : undefined}
                  {...register("password", {
                    required: "Introduce una contraseña.",
                    minLength: {
                      value: 10,
                      message: "Usa al menos 10 caracteres."
                    },
                    validate: {
                      complexity: (value) =>
                        /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value)
                          ? true
                          : "Incluye mayúscula, minúscula y número."
                    }
                  })}
                />
                <button
                  type="button"
                  className="field-toggle"
                  onClick={() => setShowPasswords((value) => !value)}
                  aria-label={showPasswords ? "Ocultar contraseña" : "Ver contraseña"}
                  aria-pressed={showPasswords}
                >
                  {showPasswords ? "Ocultar" : "Ver"}
                </button>
              </div>
              {errors.password ? (
                <p id="setup-password-error" className="field-error">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="setup-password-confirm">
                Repite la contraseña
              </label>
              <div className="field-shell">
                <AuthFieldIcon kind="lock" />
                <input
                  id="setup-password-confirm"
                  className="field-input field-input-with-button"
                  type={showPasswords ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repite la contraseña"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? "setup-password-confirm-error" : undefined}
                  {...register("confirmPassword", {
                    required: "Repite la contraseña.",
                    validate: {
                      matchesPassword: (value) =>
                        value === passwordValue || "Las contraseñas deben coincidir."
                    }
                  })}
                />
              </div>
              {errors.confirmPassword ? (
                <p id="setup-password-confirm-error" className="field-error">
                  {errors.confirmPassword.message}
                </p>
              ) : null}
            </div>

            <label className="checkbox-row">
              <input type="checkbox" {...register("rememberMe")} />
              <span>Mantener sesión iniciada en este dispositivo</span>
            </label>

            <div className="auth-recovery-box">
              <p className="empty-state-title">Reglas mínimas de contraseña</p>
              <p className="empty-state-copy">
                Usa al menos 10 caracteres, con mayúscula, minúscula y número.
              </p>
            </div>

            <button className="button button-primary" type="submit" disabled={isSubmitting || !activeToken}>
              {isSubmitting ? copy.submitPending : copy.submitIdle}
            </button>
          </form>
        </div>

        <footer className="auth-footer">
          <div className="auth-footer-links">
            <Link to="/legal/privacidad">Privacidad</Link>
            <Link to="/legal/terminos">Términos de uso</Link>
            <Link to="/legal/proteccion-datos">Protección de datos</Link>
          </div>
        </footer>
      </section>
    </main>
  );
}
