/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/components/ResetPasswordRequestForm.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a reset password request form.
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
 * - ResetPasswordRequestForm()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { FormField } from "../../shared/components/FormField.jsx";
import { AuthFieldIcon } from "./AuthFieldIcon.jsx";
import { GROUP_EMAIL_PATTERN, isGroupEmail } from "../authPolicy.js";

export function ResetPasswordRequestForm({ requestPasswordReset, setStatus }) {
  async function handleResetSubmit(event) {
    event.preventDefault();
    const formValues = Object.fromEntries(new FormData(event.currentTarget));

    if (!isGroupEmail(formValues.email)) {
      setStatus({
        tone: "warning",
        message: "La recuperación solo está disponible para correos @al-kazires.org."
      });
      return;
    }

    const result = await requestPasswordReset(formValues);
    setStatus({ tone: result.ok ? "success" : "warning", message: result.message });
  }

  return (
    <form className="form-stack" onSubmit={handleResetSubmit} noValidate>
      <FormField id="reset-email" label="Correo asociado">
        <AuthFieldIcon kind="mail" />
        <input
          id="reset-email"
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

      <button className="button button-primary" type="submit">
        Solicitar recuperación
      </button>
    </form>
  );
}
