/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/security/rateLimits.js
 * Modulo principal: server/security
 * Rol del fichero: Archivo de soporte del dominio seguridad backend. Participa en la implementacion actual de rate limits.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/security/requestNetwork.js
 *
 * Puntos de entrada / bloques principales:
 * - loginRateLimit
 * - passwordSetupRateLimit
 * - passwordResetRequestRateLimit
 * - passwordResetCompleteRateLimit
 * - passwordChangeRateLimit
 * - registrationRequestRateLimit
 * - signupRequestPinRateLimit
 * - signupVerifyPinRateLimit
 * - adminReviewRateLimit
 * - eventAttendancePinManageRateLimit
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { rateLimit } from "express-rate-limit";
import { getRequestNetworkKey } from "./requestNetwork.js";

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function normalizeToken(value) {
  return typeof value === "string" ? value.trim() : "";
}

function buildRateLimitResponse(res, code, message) {
  res.status(429).json({
    code,
    message
  });
}

export const loginRateLimit = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${getRequestNetworkKey(req)}:${normalizeEmail(req.body?.email) || "anonymous"}`,
  handler: (_req, res) =>
    buildRateLimitResponse(
      res,
      "AUTH_LOGIN_RATE_LIMITED",
      "Demasiados intentos de inicio de sesión. Espera unos minutos antes de volver a intentarlo."
    )
});

export const passwordSetupRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${getRequestNetworkKey(req)}:${normalizeToken(req.body?.token) || "anonymous"}`,
  handler: (_req, res) =>
    buildRateLimitResponse(
      res,
      "AUTH_SETUP_RATE_LIMITED",
      "Demasiados intentos con el enlace de activación. Espera unos minutos antes de reintentar."
    )
});

export const passwordResetRequestRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 4,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => `${getRequestNetworkKey(req)}:${normalizeEmail(req.body?.email) || "anonymous"}`,
  handler: (_req, res) =>
    buildRateLimitResponse(
      res,
      "AUTH_PASSWORD_RESET_REQUEST_RATE_LIMITED",
      "Se han solicitado demasiados enlaces de recuperación en poco tiempo. Espera un momento antes de volver a intentarlo."
    )
});

export const passwordResetCompleteRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${getRequestNetworkKey(req)}:${normalizeToken(req.body?.token) || "anonymous"}`,
  handler: (_req, res) =>
    buildRateLimitResponse(
      res,
      "AUTH_PASSWORD_RESET_COMPLETE_RATE_LIMITED",
      "Demasiados intentos con el enlace de recuperación. Espera unos minutos antes de reintentar."
    )
});

export const passwordChangeRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${getRequestNetworkKey(req)}:${req.authSession?.userId || "anonymous"}`,
  handler: (_req, res) =>
    buildRateLimitResponse(
      res,
      "AUTH_PASSWORD_CHANGE_RATE_LIMITED",
      "Se han intentado demasiados cambios de contraseña en poco tiempo. Espera un momento antes de volver a intentarlo."
    )
});

export const registrationRequestRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => `${getRequestNetworkKey(req)}:${normalizeEmail(req.body?.email) || "anonymous"}`,
  handler: (_req, res) =>
    buildRateLimitResponse(
      res,
      "REGISTRATION_REQUEST_RATE_LIMITED",
      "Se han enviado demasiadas solicitudes en poco tiempo. Espera unos minutos antes de volver a intentarlo."
    )
});

export const signupRequestPinRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 4,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => `${getRequestNetworkKey(req)}:${normalizeEmail(req.body?.email) || "anonymous"}`,
  handler: (_req, res) =>
    buildRateLimitResponse(
      res,
      "SIGNUP_PIN_REQUEST_RATE_LIMITED",
      "Has solicitado demasiados PIN en poco tiempo. Espera un momento antes de volver a intentarlo."
    )
});

export const signupVerifyPinRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${getRequestNetworkKey(req)}:${normalizeEmail(req.body?.email) || "anonymous"}`,
  handler: (_req, res) =>
    buildRateLimitResponse(
      res,
      "SIGNUP_PIN_VERIFY_RATE_LIMITED",
      "Demasiados intentos de verificación. Espera unos minutos antes de volver a intentarlo."
    )
});

export const adminReviewRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => `${getRequestNetworkKey(req)}:${req.authSession?.userId || "anonymous"}`,
  handler: (_req, res) =>
    buildRateLimitResponse(
      res,
      "ADMIN_REVIEW_RATE_LIMITED",
      "Se han realizado demasiadas acciones administrativas en muy poco tiempo. Inténtalo de nuevo en un momento."
    )
});

export const eventAttendancePinManageRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) =>
    `${getRequestNetworkKey(req)}:${req.authSession?.userId || "anonymous"}:${req.params?.eventId || "event"}`,
  handler: (_req, res) =>
    buildRateLimitResponse(
      res,
      "EVENT_ATTENDANCE_PIN_RATE_LIMITED",
      "Se han gestionado demasiados PIN de asistencia en muy poco tiempo. Espera un momento antes de reintentar."
    )
});

export const eventAttendanceCheckInRateLimit = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 12,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) =>
    `${getRequestNetworkKey(req)}:${req.authSession?.userId || "anonymous"}:${req.params?.eventId || "event"}`,
  handler: (_req, res) =>
    buildRateLimitResponse(
      res,
      "EVENT_ATTENDANCE_CHECKIN_RATE_LIMITED",
      "Has intentado demasiados PIN en poco tiempo. Espera un momento antes de volver a probar."
    )
});
