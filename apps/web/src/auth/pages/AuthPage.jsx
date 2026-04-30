/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/pages/AuthPage.jsx
 * Modulo principal: src/auth
 * Rol del fichero: Pantalla React del dominio auth frontend. Presenta la ruta o vista operativa asociada a auth page.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-22
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/src/legal/components/LegalDocumentDialog.jsx
 * - apps/web/src/legal/legalDocuments.js
 * - apps/web/src/shared/components/BrandMark.jsx
 * - apps/web/src/shared/components/StatusNotice.jsx
 * - apps/web/src/shared/hooks/usePageMetadata.js
 * - apps/web/src/auth/components/LoginForm.jsx
 * - apps/web/src/auth/components/ResetPasswordRequestForm.jsx
 * - apps/web/src/auth/components/SignupStoryForm.jsx
 * - apps/web/src/auth/components/VerifySignupPinForm.jsx
 * - apps/web/src/auth/context/AuthContext.jsx
 *
 * Puntos de entrada / bloques principales:
 * - AuthPage()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { useState } from "react";
import { LegalDocumentDialog } from "../../legal/components/LegalDocumentDialog.jsx";
import { legalDocumentLinks } from "../../legal/legalDocuments.js";
import { BrandMark } from "../../shared/components/BrandMark.jsx";
import { StatusNotice } from "../../shared/components/StatusNotice.jsx";
import { usePageMetadata } from "../../shared/hooks/usePageMetadata.js";
import { LoginForm } from "../components/LoginForm.jsx";
import { ResetPasswordRequestForm } from "../components/ResetPasswordRequestForm.jsx";
import { SignupStoryForm } from "../components/SignupStoryForm.jsx";
import { VerifySignupPinForm } from "../components/VerifySignupPinForm.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const viewContent = {
  login: {
    title: "¡Bienvenido!",
    description: "Inicia sesión con tu correo @al-kazires.org."
  },
  signup: {
    title: "Primer acceso",
    description: "Completa tu perfil paso a paso. Al final te enviaremos un PIN al correo del grupo."
  },
  verify: {
    title: "Verifica tu correo",
    description: "Introduce el PIN recibido y define tu contraseña para terminar el alta."
  },
  reset: {
    title: "Recupera tu cuenta",
    description: "Te enviaremos un enlace temporal por correo."
  }
};

export function AuthPage() {
  const { signInWithPassword, requestPasswordReset, requestEmailSignupPin, verifyEmailSignupPin } =
    useAuth();
  const [activeView, setActiveView] = useState("login");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showVerifyPassword, setShowVerifyPassword] = useState(false);
  const [status, setStatus] = useState(null);
  const [loginPending, setLoginPending] = useState(false);
  const [activeLegalDocumentId, setActiveLegalDocumentId] = useState(null);
  const [signupContext, setSignupContext] = useState({
    email: ""
  });

  async function submitSignupRequest(values) {
    return requestEmailSignupPin(values);
  }

  function handleSignupResolved(result, values) {
    setSignupContext({
      email: result.data?.email ?? values.email
    });
    setStatus(null);
    setActiveView("verify");
  }

  const currentView = viewContent[activeView];
  const isSignupView = activeView === "signup";
  const isLoginView = activeView === "login";
  const isVisualAuthView = isLoginView || isSignupView;
  const authBodyClassName = isSignupView
    ? "auth-body auth-body-simple auth-body-signup"
    : isLoginView
      ? "auth-body auth-body-simple auth-body-login"
      : "auth-body auth-body-simple auth-body-flow";
  const authCopyBlockClassName = isSignupView
    ? ""
    : isLoginView
      ? "auth-copy-block auth-copy-block-login"
      : "auth-copy-block auth-copy-block-flow";
  const currentDescription =
    activeView === "verify" && signupContext.email
      ? `Revisa ${signupContext.email} e introduce el PIN de 6 dígitos para terminar el alta.`
      : currentView.description;
  const metadataTitleByView = {
    login: "Acceso",
    signup: "Primer acceso",
    verify: "Verifica tu correo",
    reset: "Recupera tu cuenta"
  };

  usePageMetadata({
    title: metadataTitleByView[activeView] ?? "Acceso",
    description: currentDescription
  });

  return (
    <main className={`auth-shell ${isVisualAuthView ? "auth-shell-login" : ""}`}>
      <a className="skip-link" href="#auth-main-content">
        Saltar al formulario
      </a>

      <div className="auth-page-frame">
        <section
          className={
            isSignupView
              ? "auth-card auth-card-simple auth-card-login auth-card-signup auth-card-signup-layout"
              : isLoginView
                ? "auth-card auth-card-simple auth-card-login"
                : "auth-card auth-card-simple"
          }
          aria-labelledby="auth-title"
        >
        <header className="auth-hero">
          <div className="auth-hero-brand">
            <BrandMark />
            <div>
              <p className="auth-hero-title">Al-Kazires</p>
              <p className="auth-hero-claim">Siempre listos</p>
            </div>
          </div>
          {isVisualAuthView ? (
            <div className="auth-hero-motto" aria-hidden="true">
              <span className="auth-hero-motto-icon">{"\u2665"}</span>
              <span>{"Construyendo hoy el ma\u00f1ana que so\u00f1amos"}</span>
            </div>
          ) : null}
        </header>

        <div id="auth-main-content" className={authBodyClassName}>
          {!isSignupView ? (
            <div className={authCopyBlockClassName}>
              <h1 id="auth-title" className="auth-form-title">
                {currentView.title}
              </h1>
              <p className="auth-form-copy">{currentDescription}</p>
            </div>
          ) : (
            <>
              <div className="auth-signup-toolbar">
                <button
                  type="button"
                  className="auth-back-link auth-back-link-signup"
                  onClick={() => setActiveView("login")}
                >
                  <span className="auth-back-link-chevron" aria-hidden="true" />
                  <span>Volver al acceso</span>
                </button>
              </div>

              <div className="sr-only">
                <h1 id="auth-title" className="auth-form-title">
                  {currentView.title}
                </h1>
                <p className="auth-form-copy">{currentDescription}</p>
              </div>
            </>
          )}

          {status ? <StatusNotice tone={status.tone}>{status.message}</StatusNotice> : null}

          {!isSignupView && activeView !== "login" ? (
            <button type="button" className="auth-back-link" onClick={() => setActiveView("login")}>
              <span className="auth-back-link-chevron" aria-hidden="true" />
              <span>Volver al acceso</span>
            </button>
          ) : null}

          {activeView === "login" ? (
            <LoginForm
              loginPending={loginPending}
              showPassword={showLoginPassword}
              togglePassword={() => setShowLoginPassword((value) => !value)}
              onForgotPassword={() => setActiveView("reset")}
              onCreateAccount={() => setActiveView("signup")}
              onSubmit={async (formValues) => {
                if (formValues?.ok === false) {
                  setStatus({
                    tone: "warning",
                    message: formValues.message
                  });
                  return;
                }

                setLoginPending(true);

                try {
                  const result = await signInWithPassword(formValues);
                  setStatus({ tone: result.ok ? "success" : "warning", message: result.message });
                } finally {
                  setLoginPending(false);
                }
              }}
            />
          ) : null}

          {activeView === "signup" ? (
            <SignupStoryForm
              submitSignupRequest={submitSignupRequest}
              setStatus={setStatus}
              onSignupResolved={handleSignupResolved}
            />
          ) : null}

          {activeView === "verify" ? (
            <VerifySignupPinForm
              signupContext={signupContext}
              showPassword={showVerifyPassword}
              togglePassword={() => setShowVerifyPassword((value) => !value)}
              verifyEmailSignupPin={verifyEmailSignupPin}
              setStatus={setStatus}
            />
          ) : null}

          {activeView === "reset" ? (
            <ResetPasswordRequestForm requestPasswordReset={requestPasswordReset} setStatus={setStatus} />
          ) : null}
        </div>

        <footer className={`auth-footer ${isVisualAuthView ? "auth-footer-login" : ""}`}>
          <div className="auth-footer-links">
            {legalDocumentLinks.map((legalLink, index) => (
              <span className="auth-footer-link-group" key={legalLink.id}>
                {index > 0 ? (
                  <span className="auth-footer-separator" aria-hidden="true">
                    |
                  </span>
                ) : null}
                <button
                  type="button"
                  className="auth-footer-link-button"
                  onClick={() => setActiveLegalDocumentId(legalLink.id)}
                >
                  {legalLink.label}
                </button>
              </span>
            ))}
          </div>
        </footer>
      </section>

      </div>

      <LegalDocumentDialog
        documentId={activeLegalDocumentId}
        open={Boolean(activeLegalDocumentId)}
        onClose={() => setActiveLegalDocumentId(null)}
      />
    </main>
  );
}
