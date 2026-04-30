/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/components/VerifySignupPinForm.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a verify signup pin form.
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
 * - VerifySignupPinForm()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { AuthFieldIcon } from "./AuthFieldIcon.jsx";
import { GROUP_EMAIL_PATTERN } from "../authPolicy.js";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export function VerifySignupPinForm({
  signupContext,
  showPassword,
  togglePassword,
  verifyEmailSignupPin,
  setStatus
}) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      email: signupContext.email ?? "",
      pinCode: "",
      password: "",
      confirmPassword: "",
      rememberMe: false
    }
  });
  const passwordValue = watch("password");

  const hasLockedEmail = Boolean(signupContext.email);
  const emailField = register("email", {
    required: "Introduce tu correo del grupo.",
    pattern: {
      value: GROUP_EMAIL_PATTERN,
      message: "Solo se permiten correos @al-kazires.org."
    }
  });

  useEffect(() => {
    reset({
      email: signupContext.email ?? "",
      pinCode: "",
      password: "",
      confirmPassword: "",
      rememberMe: false
    });
  }, [reset, signupContext.email]);

  async function onSubmit(values) {
    const result = await verifyEmailSignupPin(values);

    if (!result.ok) {
      Object.entries(result.fieldErrors ?? {}).forEach(([fieldName, fieldMessages]) => {
        if (fieldMessages?.length) {
          setError(fieldName, {
            type: "server",
            message: fieldMessages[0]
          });
        }
      });

      setStatus({
        tone: "warning",
        message: result.message
      });
    }
  }

  return (
    <form className="form-stack auth-verify-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      {hasLockedEmail ? (
        <div className="field-group verify-email-group">
          <input type="hidden" {...emailField} />
          <span className="field-label">Correo electrónico</span>
          <div className="verify-email-display" aria-label={`Correo electrónico ${signupContext.email}`}>
            <AuthFieldIcon kind="mail" />
            <span>{signupContext.email}</span>
          </div>
        </div>
      ) : (
        <div className="field-group">
            <label className="field-label" htmlFor="verify-email">
              Correo electrónico
          </label>
          <div className="field-shell">
            <AuthFieldIcon kind="mail" />
            <input
              id="verify-email"
              className="field-input"
              type="email"
              autoComplete="email"
              inputMode="email"
              spellCheck="false"
              placeholder="tu-correo@al-kazires.org"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "verify-email-error" : undefined}
              {...emailField}
            />
          </div>
          {errors.email ? (
            <p id="verify-email-error" className="field-error">
              {errors.email.message}
            </p>
          ) : null}
        </div>
      )}

      <div className="field-group">
        <label className="field-label" htmlFor="verify-pin">
          PIN recibido por correo
        </label>
        <div className="field-shell">
          <AuthFieldIcon kind="pin" />
          <input
            id="verify-pin"
            className="field-input"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="123456"
            maxLength={6}
            aria-invalid={Boolean(errors.pinCode)}
            aria-describedby={errors.pinCode ? "verify-pin-error" : undefined}
            {...register("pinCode", {
              required: "Introduce el PIN de 6 dígitos.",
              pattern: {
                value: /^\d{6}$/,
                message: "Introduce el PIN de 6 dígitos."
              }
            })}
          />
        </div>
        {errors.pinCode ? (
          <p id="verify-pin-error" className="field-error">
            {errors.pinCode.message}
          </p>
        ) : null}
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="verify-password">
          Contraseña
        </label>
        <div className="field-shell">
          <AuthFieldIcon kind="lock" />
          <input
            id="verify-password"
            className="field-input field-input-with-button"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Crea una contraseña segura"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "verify-password-error" : undefined}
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
            onClick={togglePassword}
            aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
            aria-pressed={showPassword}
          >
            {showPassword ? "Ocultar" : "Ver"}
          </button>
        </div>
        {errors.password ? (
          <p id="verify-password-error" className="field-error">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="verify-confirm-password">
          Repite la contraseña
        </label>
        <div className="field-shell">
          <AuthFieldIcon kind="lock" />
          <input
            id="verify-confirm-password"
            className="field-input"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Repite la contraseña"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? "verify-confirm-password-error" : undefined}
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
          <p id="verify-confirm-password-error" className="field-error">
            {errors.confirmPassword.message}
          </p>
        ) : null}
      </div>

      <label className="checkbox-row">
        <input type="checkbox" {...register("rememberMe")} />
        <span>Mantener sesión iniciada en este dispositivo</span>
      </label>

      <button className="button button-primary" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Verificando..." : "Verificar PIN y crear cuenta"}
      </button>
    </form>
  );
}
