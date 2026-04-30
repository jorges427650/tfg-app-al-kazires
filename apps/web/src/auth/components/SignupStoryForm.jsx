/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/components/SignupStoryForm.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Componente React reutilizable del dominio auth frontend. Encapsula la UI y la interaccion principal asociada a signup story form.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-22
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/legal/components/LegalDocumentDialog.jsx
 * - apps/web/src/auth/components/ProfilePhotoCropper.jsx
 * - apps/web/src/auth/authPolicy.js
 * - apps/web/src/auth/utils/profilePhoto.js
 * - apps/web/src/shared/components/InitialsAvatar.jsx
 * - apps/web/src/shared/utils/imageEncoding.js
 *
 * Puntos de entrada / bloques principales:
 * - SignupStoryForm()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { LegalDocumentDialog } from "../../legal/components/LegalDocumentDialog.jsx";
import { ProfilePhotoCropper } from "./ProfilePhotoCropper.jsx";
import { PROFILE_PHOTO_ACCEPT, PUBLIC_SIGNUP_SECTION_OPTIONS } from "../authPolicy.js";
import { validateProfilePhotoFile } from "../utils/profilePhoto.js";
import { InitialsAvatar } from "../../shared/components/InitialsAvatar.jsx";
import { readFileAsDataUrl } from "../../shared/utils/imageEncoding.js";

const signupSteps = [
  {
    key: "fullName",
    shortLabel: "Identificación",
    eyebrow: "Paso 1 de 6",
    title: "¿Cómo te llamas?",
    description: "Usaremos tu nombre real para identificar tu cuenta dentro del grupo.",
    trustNote: "Usamos tu nombre únicamente dentro de la plataforma para que el equipo pueda reconocerte.",
    fields: ["fullName"]
  },
  {
    key: "email",
    shortLabel: "Contacto",
    eyebrow: "Paso 2 de 6",
    title: "¿Cuál es tu correo del grupo?",
    description: "Solo aceptamos correos terminados en @al-kazires.org.",
    trustNote: "Usaremos tu correo del grupo para validar el acceso, enviarte el PIN y mantener tu cuenta vinculada al equipo.",
    fields: ["email"]
  },
  {
    key: "section",
    shortLabel: "Sección",
    eyebrow: "Paso 3 de 6",
    title: "¿De qué sección eres scouter?",
    description: "Elige la sección en la que trabajas como scouter. La usaremos para mostrarte la agenda y los paneles que correspondan.",
    trustNote: "Tu sección nos ayuda a mostrarte información relevante y a preparar permisos más precisos para eventos internos.",
    fields: ["section"]
  },
  {
    key: "birthDate",
    shortLabel: "Datos",
    eyebrow: "Paso 4 de 6",
    title: "¿Cuál es tu fecha de nacimiento?",
    description: "La usamos para completar tu perfil y calcular automáticamente la edad.",
    trustNote: "La fecha se usa como dato interno de identificación y ayuda a evitar confusiones entre perfiles parecidos.",
    fields: ["birthDate"]
  },
  {
    key: "photo",
    shortLabel: "Foto",
    eyebrow: "Paso 5 de 6",
    title: "¿Quieres poner una foto de perfil?",
    description: "Es opcional. Si la subes, podrás recortarla y ajustarla antes de guardarla.",
    trustNote: "La foto es opcional y solo se muestra dentro de la app para que el equipo pueda reconocerte mejor.",
    fields: []
  },
  {
    key: "legalAccepted",
    shortLabel: "Revisión",
    eyebrow: "Paso 6 de 6",
    title: "Ya casi está",
    description: "Confirma la información legal para que podamos enviarte el PIN de verificación.",
    trustNote: "Puedes revisar privacidad, términos y protección de datos antes de enviar el PIN de verificación.",
    fields: ["legalAccepted"]
  }
];

function getBirthDateMax() {
  return new Date().toISOString().slice(0, 10);
}

export function SignupStoryForm({ submitSignupRequest, setStatus, onSignupResolved }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [cropSource, setCropSource] = useState(null);
  const [photoError, setPhotoError] = useState("");
  const [activeLegalDocumentId, setActiveLegalDocumentId] = useState(null);
  const photoInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    trigger,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      fullName: "",
      email: "",
      section: "",
      birthDate: "",
      profilePhotoDataUrl: null,
      legalAccepted: false
    }
  });

  const currentStep = signupSteps[stepIndex];
  const profilePhotoDataUrl = watch("profilePhotoDataUrl");
  const summary = watch(["fullName", "email", "section", "birthDate"]);
  const summaryMap = useMemo(
    () => ({
      fullName: summary[0],
      email: summary[1],
      section: summary[2],
      birthDate: summary[3]
    }),
    [summary]
  );

  useEffect(() => {
    return () => {
      if (cropSource?.startsWith("blob:")) {
        URL.revokeObjectURL(cropSource);
      }
    };
  }, [cropSource]);

  function clearStatusAndLocalErrors() {
    setStatus(null);
    setPhotoError("");
  }

  async function goNextStep() {
    clearStatusAndLocalErrors();

    if (!currentStep.fields.length) {
      setStepIndex((value) => Math.min(value + 1, signupSteps.length - 1));
      return;
    }

    const isStepValid = await trigger(currentStep.fields, { shouldFocus: true });

    if (isStepValid) {
      setStepIndex((value) => Math.min(value + 1, signupSteps.length - 1));
    }
  }

  function goPreviousStep() {
    clearStatusAndLocalErrors();
    setStepIndex((value) => Math.max(value - 1, 0));
  }

  async function handlePhotoSelection(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    clearStatusAndLocalErrors();
    const validationMessage = validateProfilePhotoFile(file);

    if (validationMessage) {
      setPhotoError(validationMessage);
      return;
    }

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

  function handleCropConfirm(dataUrl) {
    setValue("profilePhotoDataUrl", dataUrl, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true
    });
    clearErrors("profilePhotoDataUrl");
    setPhotoError("");
    setCropSource(null);
  }

  function handleRemovePhoto() {
    setValue("profilePhotoDataUrl", null, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true
    });
    setPhotoError("");
  }

  function openPhotoPicker() {
    photoInputRef.current?.click();
  }

  async function onSubmit(values) {
    clearStatusAndLocalErrors();
    const result = await submitSignupRequest(values);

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
      return;
    }

    setStatus(null);
    onSignupResolved(result, values);
  }

  function handleKeyDown(event) {
    if (event.key !== "Enter") {
      return;
    }

    const tagName = event.target?.tagName;

    if (tagName === "TEXTAREA" || tagName === "BUTTON") {
      return;
    }

    if (stepIndex < signupSteps.length - 1) {
      event.preventDefault();
      void goNextStep();
    }
  }

  const photoButtonDescribedBy = [
    "signup-photo-help",
    photoError ? "signup-photo-error" : null,
    errors.profilePhotoDataUrl ? "signup-photo-field-error" : null
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <>
      <form
        className="form-stack signup-story-form"
        onSubmit={handleSubmit(onSubmit)}
        onKeyDown={handleKeyDown}
        noValidate
      >
        <input type="hidden" {...register("profilePhotoDataUrl")} />
        <div key={currentStep.key} className="signup-story-panel">
          <div className="signup-story-stage">
            <div className="signup-story-question">
              <div
                className="signup-story-progress-strip"
                role="progressbar"
                aria-label="Progreso del alta"
                aria-valuemin={1}
                aria-valuemax={signupSteps.length}
                aria-valuenow={stepIndex + 1}
                aria-valuetext={`Paso ${stepIndex + 1} de ${signupSteps.length}`}
              >
                <div className="signup-story-progress">
                  {signupSteps.map((step, index) => (
                    <span
                      key={step.key}
                      className={`signup-story-progress-step ${index <= stepIndex ? "signup-story-progress-step-active" : ""}`}
                      aria-hidden="true"
                    >
                      <span className="signup-story-progress-number">{index + 1}</span>
                      <span className="signup-story-progress-label">{step.shortLabel}</span>
                    </span>
                  ))}
                </div>
              </div>
              <p className="signup-step-label">{currentStep.eyebrow}</p>
              <h2 className="auth-form-title signup-story-title">{currentStep.title}</h2>
              <p className="auth-form-copy signup-story-copy">{currentStep.description}</p>
            </div>

            {currentStep.key === "fullName" ? (
              <div className="field-group signup-story-field-group">
                <label className="field-label" htmlFor="signup-name-story">
                  Nombre y apellidos
                </label>
                <div className="field-shell">
                  <input
                    id="signup-name-story"
                    className="field-input signup-story-input"
                    type="text"
                    autoComplete="name"
                    placeholder="Ej. Juan Pérez García"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? "signup-fullname-error" : undefined}
                    {...register("fullName", {
                      required: "Introduce nombre y apellidos.",
                      minLength: {
                        value: 5,
                        message: "Introduce nombre y apellidos."
                      }
                    })}
                  />
                </div>
                {errors.fullName ? (
                  <p id="signup-fullname-error" className="field-error">
                    {errors.fullName.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            {currentStep.key === "email" ? (
              <div className="field-group signup-story-field-group">
                <label className="field-label" htmlFor="signup-email-story">
                  Correo electrónico
                </label>
                <div className="field-shell">
                  <input
                    id="signup-email-story"
                    className="field-input signup-story-input"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    spellCheck="false"
                    placeholder="tu-correo@al-kazires.org"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "signup-email-error" : undefined}
                    {...register("email", {
                        required: "Introduce un correo válido.",
                      pattern: {
                        value: /^[^\s@]+@al-kazires\.org$/i,
                        message: "Solo se permiten correos @al-kazires.org."
                      }
                    })}
                  />
                </div>
                {errors.email ? (
                  <p id="signup-email-error" className="field-error">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            {currentStep.key === "section" ? (
              <div className="field-group signup-story-field-group">
                <label className="field-label" htmlFor="signup-section-story">
                  Sección como scouter
                </label>
                <div className="field-shell">
                  <select
                    id="signup-section-story"
                    className="field-input signup-story-input"
                    defaultValue=""
                    aria-invalid={Boolean(errors.section)}
                    aria-describedby={errors.section ? "signup-section-error" : undefined}
                    {...register("section", { required: "Selecciona la sección de la que eres scouter." })}
                  >
                    <option value="" disabled>
                      Selecciona tu sección de scouter
                    </option>
                    {PUBLIC_SIGNUP_SECTION_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.section ? (
                  <p id="signup-section-error" className="field-error">
                    {errors.section.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            {currentStep.key === "birthDate" ? (
              <div className="field-group signup-story-field-group">
                <label className="field-label" htmlFor="signup-birthdate-story">
                  Fecha de nacimiento
                </label>
                <div className="field-shell">
                  <input
                    id="signup-birthdate-story"
                    className="field-input signup-story-input"
                    type="date"
                    max={getBirthDateMax()}
                    aria-invalid={Boolean(errors.birthDate)}
                    aria-describedby={errors.birthDate ? "signup-birthdate-error" : undefined}
                    {...register("birthDate", {
                      required: "Introduce tu fecha de nacimiento."
                    })}
                  />
                </div>
                {errors.birthDate ? (
                  <p id="signup-birthdate-error" className="field-error">
                    {errors.birthDate.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            {currentStep.key === "photo" ? (
              <div className="signup-story-photo-step">
                <div className="signup-photo-preview-shell">
                  {profilePhotoDataUrl ? (
                    <img
                      className="signup-photo-preview"
                      src={profilePhotoDataUrl}
                      alt="Vista previa de la foto de perfil"
                      decoding="async"
                      width="256"
                      height="256"
                    />
                  ) : (
                    <InitialsAvatar className="signup-photo-placeholder" fullName={summaryMap.fullName} />
                  )}
                </div>

                <div className="signup-photo-actions">
                  <button
                    className="button button-secondary signup-photo-button"
                    type="button"
                    onClick={openPhotoPicker}
                    aria-describedby={photoButtonDescribedBy}
                    disabled={isSubmitting}
                  >
                    {profilePhotoDataUrl ? "Cambiar foto" : "Subir foto"}
                  </button>
                  <input
                    ref={photoInputRef}
                    id="signup-profile-photo-file"
                    className="sr-only"
                    type="file"
                    accept={PROFILE_PHOTO_ACCEPT}
                    onChange={handlePhotoSelection}
                    disabled={isSubmitting}
                    tabIndex={-1}
                  />
                  {profilePhotoDataUrl ? (
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={handleRemovePhoto}
                      disabled={isSubmitting}
                    >
                      Quitar foto
                    </button>
                  ) : null}
                </div>

                <p id="signup-photo-help" className="signup-photo-help">
                  La foto es opcional. Si la subes, la dejaremos cuadrada y ajustada para que quede bien en tu perfil.
                </p>
                {photoError ? (
                  <p id="signup-photo-error" className="field-error">
                    {photoError}
                  </p>
                ) : null}
                {errors.profilePhotoDataUrl ? (
                  <p id="signup-photo-field-error" className="field-error">
                    {errors.profilePhotoDataUrl.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            {currentStep.key === "legalAccepted" ? (
              <div className="signup-story-legal-step">
                <dl className="signup-summary-list">
                  <div>
                    <dt>Nombre</dt>
                    <dd>{summaryMap.fullName || "Sin completar"}</dd>
                  </div>
                  <div>
                    <dt>Correo</dt>
                    <dd>{summaryMap.email || "Sin completar"}</dd>
                  </div>
                  <div>
                      <dt>Sección como scouter</dt>
                    <dd>
                      {PUBLIC_SIGNUP_SECTION_OPTIONS.find((option) => option.value === summaryMap.section)?.label ||
                        "Sin completar"}
                    </dd>
                  </div>
                  <div>
                      <dt>Cumpleaños</dt>
                    <dd>{summaryMap.birthDate || "Sin completar"}</dd>
                  </div>
                </dl>

                <label className="checkbox-row checkbox-row-block signup-legal-checkbox">
                  <input
                    type="checkbox"
                    aria-invalid={Boolean(errors.legalAccepted)}
                    aria-describedby={errors.legalAccepted ? "signup-legal-error" : undefined}
                    {...register("legalAccepted", {
                      required: "Debes aceptar la información legal para continuar."
                    })}
                  />
                  <span>
                    Acepto{" "}
                    <button
                      type="button"
                      className="text-link text-link-button"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setActiveLegalDocumentId("privacidad");
                      }}
                    >
                      privacidad
                    </button>
                    ,{" "}
                    <button
                      type="button"
                      className="text-link text-link-button"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setActiveLegalDocumentId("terminos");
                      }}
                    >
                      términos
                    </button>{" "}
                    y{" "}
                    <button
                      type="button"
                      className="text-link text-link-button"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setActiveLegalDocumentId("proteccion-datos");
                      }}
                    >
                      protección de datos
                    </button>
                    .
                  </span>
                </label>
                {errors.legalAccepted ? (
                  <p id="signup-legal-error" className="field-error">
                    {errors.legalAccepted.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            {currentStep.trustNote ? (
              <p className="signup-story-trust-note">
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M12 3 5.5 5.8v5.1c0 4.1 2.6 7.9 6.5 9.1 3.9-1.2 6.5-5 6.5-9.1V5.8L12 3Z" />
                </svg>
                <span>{currentStep.trustNote}</span>
              </p>
            ) : null}
          </div>
        </div>

        <div className="signup-story-actions">
          {stepIndex > 0 ? (
            <button type="button" className="button button-secondary" onClick={goPreviousStep}>
              Atrás
            </button>
          ) : (
            <span className="signup-story-actions-spacer" aria-hidden="true" />
          )}

          {stepIndex < signupSteps.length - 1 ? (
            <button type="button" className="button button-primary" onClick={goNextStep}>
              Siguiente →
            </button>
          ) : (
            <button className="button button-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Enviando PIN..." : "Enviar PIN de verificación"}
            </button>
          )}
        </div>
      </form>

      {cropSource ? (
        <ProfilePhotoCropper source={cropSource} onCancel={handleCropCancel} onConfirm={handleCropConfirm} />
      ) : null}

      <LegalDocumentDialog
        documentId={activeLegalDocumentId}
        open={Boolean(activeLegalDocumentId)}
        onClose={() => setActiveLegalDocumentId(null)}
      />
    </>
  );
}
