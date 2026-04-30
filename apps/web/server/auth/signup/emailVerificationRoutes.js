/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/signup/emailVerificationRoutes.js
 * Modulo principal: server/auth/signup
 * Rol del fichero: Router Express del dominio alta backend. Declara endpoints HTTP, validacion de entrada, permisos y respuestas normalizadas.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/http/routeToolkit.js
 * - apps/web/server/auth/session/repository.js
 * - apps/web/server/auth/signup/emailVerificationRepository.js
 * - apps/web/server/auth/signup/emailVerificationSchema.js
 * - apps/web/server/auth/password-reset/passwordSecurity.js
 * - apps/web/server/auth/session/clientContext.js
 * - apps/web/server/auth/session/cookies.js
 * - apps/web/server/notifications/emailSender.js
 *
 * Puntos de entrada / bloques principales:
 * - POST /signup/request-pin
 * - POST /signup/verify-pin
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Router } from "express";
import {
  createRouteHandler,
  sendJson
} from "../../http/routeToolkit.js";
import { getSessionFromToken } from "../session/repository.js";
import {
  issueSignupVerificationCode,
  verifySignupCodeAndCreateAccount
} from "./emailVerificationRepository.js";
import {
  requestSignupPinSchema,
  verifySignupPinSchema
} from "./emailVerificationSchema.js";
import {
  hashOneTimeCode,
  hashPassword,
  verifyOneTimeCode
} from "../password-reset/passwordSecurity.js";
import { getSessionClientContext } from "../session/clientContext.js";
import { setSessionCookie } from "../session/cookies.js";
import { sendSignupPinEmail } from "../../notifications/emailSender.js";
import {
  signupRequestPinRateLimit,
  signupVerifyPinRateLimit
} from "../../security/rateLimits.js";

export const emailVerificationRouter = Router();

function getRequestSessionContext(req) {
  return getSessionClientContext(req);
}

emailVerificationRouter.post(
  "/signup/request-pin",
  signupRequestPinRateLimit,
  createRouteHandler(
    {
      fallbackCode: "SIGNUP_REQUEST_PIN_ERROR",
      fallbackMessage: "No se pudo enviar el PIN de verificacion.",
      validationMessage: "Revisa los datos del formulario."
    },
    async (req, res) => {
      const payload = requestSignupPinSchema.parse(req.body ?? {});

      await issueSignupVerificationCode({
        fullName: payload.fullName,
        email: payload.email,
        section: payload.section,
        birthDate: payload.birthDate,
        profilePhotoDataUrl: payload.profilePhotoDataUrl,
        hashCode: hashOneTimeCode,
        sendCode: sendSignupPinEmail
      });

      sendJson(res, {
        status: 202,
        message:
          "Si este correo puede completar el alta, te enviaremos un PIN temporal al correo del grupo. Si ya tenias cuenta, usa acceso o recuperacion.",
        data: {
          email: payload.email
        }
      });
    }
  )
);

emailVerificationRouter.post(
  "/signup/verify-pin",
  signupVerifyPinRateLimit,
  createRouteHandler(
    {
      fallbackCode: "SIGNUP_VERIFY_PIN_ERROR",
      fallbackMessage: "No se pudo verificar el PIN.",
      validationMessage: "Revisa los datos del formulario."
    },
    async (req, res) => {
      const payload = verifySignupPinSchema.parse(req.body ?? {});
      const passwordHash = await hashPassword(payload.password);
      const sessionContext = getRequestSessionContext(req);
      const result = await verifySignupCodeAndCreateAccount({
        email: payload.email,
        pinCode: payload.pinCode,
        passwordHash,
        rememberMe: payload.rememberMe,
        sessionContext,
        verifyCode: verifyOneTimeCode
      });

      setSessionCookie(res, result.sessionToken, result.maxAgeSeconds);

      const session = await getSessionFromToken(result.sessionToken, {
        sessionContext
      });

      sendJson(res, {
        status: 201,
        message: "Cuenta creada y verificada correctamente.",
        data: {
          session
        }
      });
    }
  )
);
