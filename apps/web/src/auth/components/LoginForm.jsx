/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/components/LoginForm.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a login form.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-29
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/shared/components/FormField.jsx
 * - apps/web/src/auth/components/AuthFieldIcon.jsx
 * - apps/web/src/auth/authPolicy.js
 *
 * Puntos de entrada / bloques principales:
 * - LoginForm()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { FormField } from "../../shared/components/FormField.jsx";
import { AuthFieldIcon } from "./AuthFieldIcon.jsx";
import { GROUP_EMAIL_PATTERN, isGroupEmail } from "../authPolicy.js";

export function LoginForm({
  onSubmit,
  onForgotPassword,
  onCreateAccount,
  loginPending,
  showPassword,
  togglePassword
}) {
  async function handleSubmit(event) {
    event.preventDefault();
    const formValues = Object.fromEntries(new FormData(event.currentTarget));

    if (!isGroupEmail(formValues.email)) {
      await onSubmit({
        ok: false,
        message: "Solo se permiten correos del grupo terminados en @al-kazires.org."
      });
      return;
    }

    await onSubmit(formValues);
  }

  return (
    <form className="form-stack auth-login-form" onSubmit={handleSubmit} noValidate>
      <FormField id="auth-email" label="Correo electrónico">
        <AuthFieldIcon kind="mail" />
        <input
          id="auth-email"
          className="field-input"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          spellCheck="false"
          placeholder="tu-correo@al-kazires.org"
          pattern={GROUP_EMAIL_PATTERN.source}
          required
        />
      </FormField>

      <FormField id="auth-password" label="Contraseña">
        <AuthFieldIcon kind="lock" />
        <input
          id="auth-password"
          className="field-input field-input-with-button"
          type={showPassword ? "text" : "password"}
          name="password"
          autoComplete="current-password"
          placeholder="Introduce tu contraseña"
          enterKeyHint="go"
          required
        />
        <button
          type="button"
          className="field-toggle"
          onClick={togglePassword}
          aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
          aria-pressed={showPassword}
        >
          {showPassword ? "Ocultar" : "Ver"}
        </button>
      </FormField>

      <div className="auth-inline-row">
        <label className="checkbox-row">
          <input type="checkbox" name="rememberMe" />
          <span>Mantener sesión iniciada</span>
        </label>

        <button type="button" className="link-button" onClick={onForgotPassword}>
          ¿Has olvidado la contraseña?
        </button>
      </div>

      <div className="action-column">
        <button className="button button-primary" type="submit" disabled={loginPending}>
          <span className="auth-login-button-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M10 7.5 14.5 12 10 16.5" />
              <path d="M14.5 12H4.25" />
              <path d="M16.5 5h1.25A2.25 2.25 0 0 1 20 7.25v9.5A2.25 2.25 0 0 1 17.75 19H16.5" />
            </svg>
          </span>
          <span>{loginPending ? "Iniciando sesión..." : "Iniciar sesión"}</span>
        </button>
      </div>

      <p className="auth-inline-foot">
        ¿Primera vez en la app?{" "}
        <button type="button" className="inline-action-link" onClick={onCreateAccount}>
          Crear cuenta
        </button>
      </p>
    </form>
  );
}
