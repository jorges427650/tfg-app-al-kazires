/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/components/LoginForm.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a login form.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/auth/components/AuthFieldIcon.jsx
 * - apps/web/src/auth/authPolicy.js
 *
 * Puntos de entrada / bloques principales:
 * - LoginForm()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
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
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      <div className="field-group">
        <label className="field-label" htmlFor="auth-email">
          Correo electrónico
        </label>
        <div className="field-shell">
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
        </div>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="auth-password">
          Contraseña
        </label>
        <div className="field-shell">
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
        </div>
      </div>

      <div className="auth-inline-row">
        <label className="checkbox-row">
          <input type="checkbox" name="rememberMe" />
          <span>Mantener sesión iniciada</span>
        </label>

        <button type="button" className="link-button" onClick={onForgotPassword}>
          He olvidado la contraseña
        </button>
      </div>

      <div className="action-column">
        <button className="button button-primary" type="submit" disabled={loginPending}>
          {loginPending ? "Iniciando sesión..." : "Iniciar sesión"}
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
