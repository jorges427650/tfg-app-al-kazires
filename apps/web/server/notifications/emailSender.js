/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/notifications/emailSender.js
 * Modulo principal: server/notifications
 * Rol del fichero: Archivo de soporte del dominio notificaciones backend. Participa en la implementacion actual de email sender.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 *
 * Puntos de entrada / bloques principales:
 * - sendSignupPinEmail()
 * - sendPasswordResetEmail()
 * - sendPasswordSetupEmail()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import nodemailer from "nodemailer";
import { appConfig, emailConfig } from "../config/env.js";

let transport;

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function maskEmailAddress(email) {
  const normalizedEmail = String(email ?? "").trim();
  const atIndex = normalizedEmail.indexOf("@");

  if (atIndex <= 1) {
    return normalizedEmail;
  }

  const localPart = normalizedEmail.slice(0, atIndex);
  const domainPart = normalizedEmail.slice(atIndex + 1);

  if (!domainPart.length) {
    return `${localPart[0]}***`;
  }

  return `${localPart[0]}***@${domainPart}`;
}

function getTransport() {
  if (!emailConfig.configured) {
    return null;
  }

  if (!transport) {
    transport = nodemailer.createTransport({
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.secure,
      auth: {
        user: emailConfig.user,
        pass: emailConfig.password
      },
      disableFileAccess: true,
      disableUrlAccess: true,
      tls: {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true
      }
    });
  }

  return transport;
}

function createEmailConfigError() {
  const error = new Error(
    "El servicio de correo no está configurado todavía. Define SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD y SMTP_FROM."
  );
  error.code = "EMAIL_NOT_CONFIGURED";
  error.status = 503;
  return error;
}

function formatExpiry(expiresAt) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(expiresAt);
}

function buildAppLink(pathname) {
  return new URL(pathname, appConfig.appUrl).toString();
}

function buildTokenEntryLink(routeBase, token) {
  const url = new URL(`/${routeBase}`, appConfig.appUrl);
  url.hash = new URLSearchParams({ token }).toString();
  return url.toString();
}

export async function sendSignupPinEmail({ email, fullName, pinCode, expiresAt }) {
  const transporter = getTransport();
  const maskedRecipient = maskEmailAddress(email);

  if (!transporter) {
    if (appConfig.isProduction) {
      throw createEmailConfigError();
    }

    console.info(`[mail-dev] signup pin for ${email}: ${pinCode} (expires ${expiresAt.toISOString()})`);
    return;
  }

  const recipientName = fullName?.trim() || "Scouter";
  const expiresLabel = formatExpiry(expiresAt);
  const safeRecipientName = escapeHtml(recipientName);
  const safeExpiresLabel = escapeHtml(expiresLabel);
  const safePinCode = escapeHtml(pinCode);

  try {
    const info = await transporter.sendMail({
      from: emailConfig.from,
      to: email,
      subject: "Tu PIN de acceso a Al-Kazires App",
      text: [
        `Hola ${recipientName},`,
        "",
      `Tu PIN de verificación es: ${pinCode}`,
        "",
        `Caduca el ${expiresLabel}.`,
        "Si no has solicitado el acceso, ignora este correo.",
        "",
        "Grupo Scout Al-Kazires 462"
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1f2937;">
          <h1 style="font-size: 24px; margin-bottom: 16px;">Al-Kazires App</h1>
          <p>Hola ${safeRecipientName},</p>
      <p>Tu PIN de verificación para activar la cuenta es:</p>
          <p style="font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #d61f26;">${safePinCode}</p>
          <p>Caduca el <strong>${safeExpiresLabel}</strong>.</p>
          <p>Si no has solicitado el acceso, puedes ignorar este correo.</p>
          <p style="margin-top: 24px;">Grupo Scout Al-Kazires 462</p>
        </div>
      `
    });

    console.info("[mail] signup pin accepted", {
      to: maskedRecipient,
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response
    });
  } catch (error) {
    console.error("[mail] signup pin failed", {
      to: maskedRecipient,
      code: error?.code,
      response: error?.response,
      responseCode: error?.responseCode,
      command: error?.command,
      message: error instanceof Error ? error.message : String(error)
    });
    throw error;
  }
}

export async function sendPasswordResetEmail({ email, fullName, resetToken, expiresAt }) {
  const transporter = getTransport();
  const resetLink = buildTokenEntryLink("recuperar", resetToken);
  const maskedRecipient = maskEmailAddress(email);

  if (!transporter) {
    if (appConfig.isProduction) {
      throw createEmailConfigError();
    }

    console.info(`[mail-dev] password reset for ${email}: ${resetLink} (expires ${expiresAt.toISOString()})`);
    return;
  }

  const recipientName = fullName?.trim() || "Scouter";
  const expiresLabel = formatExpiry(expiresAt);
  const safeRecipientName = escapeHtml(recipientName);
  const safeExpiresLabel = escapeHtml(expiresLabel);
  const safeResetLink = escapeHtml(resetLink);

  try {
    const info = await transporter.sendMail({
      from: emailConfig.from,
      to: email,
    subject: "Restablece tu contraseña de Al-Kazires App",
      text: [
        `Hola ${recipientName},`,
        "",
      "Hemos recibido una solicitud para restablecer tu contraseña.",
        `Abre este enlace temporal: ${resetLink}`,
        "",
        `Caduca el ${expiresLabel}.`,
        "Si no has solicitado este cambio, ignora este correo.",
        "",
        "Grupo Scout Al-Kazires 462"
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1f2937;">
          <h1 style="font-size: 24px; margin-bottom: 16px;">Al-Kazires App</h1>
          <p>Hola ${safeRecipientName},</p>
      <p>Hemos recibido una solicitud para restablecer tu contraseña.</p>
          <p>
            <a
              href="${safeResetLink}"
              style="display: inline-block; padding: 12px 18px; background: #d61f26; color: #ffffff; text-decoration: none; border-radius: 999px; font-weight: 700;"
            >
            Restablecer contraseña
            </a>
          </p>
          <p>El enlace caduca el <strong>${safeExpiresLabel}</strong>.</p>
          <p>Si no has solicitado este cambio, puedes ignorar este correo.</p>
          <p style="margin-top: 24px;">Grupo Scout Al-Kazires 462</p>
        </div>
      `
    });

    console.info("[mail] password reset accepted", {
      to: maskedRecipient,
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response
    });
  } catch (error) {
    console.error("[mail] password reset failed", {
      to: maskedRecipient,
      code: error?.code,
      response: error?.response,
      responseCode: error?.responseCode,
      command: error?.command,
      message: error instanceof Error ? error.message : String(error)
    });
    throw error;
  }
}

export async function sendPasswordSetupEmail({ email, fullName, setupToken, expiresAt }) {
  const transporter = getTransport();
  const activationLink = buildTokenEntryLink("activar", setupToken);
  const maskedRecipient = maskEmailAddress(email);

  if (!transporter) {
    if (appConfig.isProduction) {
      throw createEmailConfigError();
    }

    console.info(`[mail-dev] password setup for ${email}: ${activationLink} (expires ${expiresAt.toISOString()})`);
    return;
  }

  const recipientName = fullName?.trim() || "Scouter";
  const expiresLabel = formatExpiry(expiresAt);
  const safeRecipientName = escapeHtml(recipientName);
  const safeExpiresLabel = escapeHtml(expiresLabel);
  const safeActivationLink = escapeHtml(activationLink);

  try {
    const info = await transporter.sendMail({
      from: emailConfig.from,
      to: email,
      subject: "Activa tu cuenta de Al-Kazires App",
      text: [
        `Hola ${recipientName},`,
        "",
      "Tu alta ha sido aprobada. Abre este enlace temporal para definir tu contraseña inicial:",
        activationLink,
        "",
        `Caduca el ${expiresLabel}.`,
        "Si no esperabas este correo, avisa a administracion.",
        "",
        "Grupo Scout Al-Kazires 462"
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1f2937;">
          <h1 style="font-size: 24px; margin-bottom: 16px;">Al-Kazires App</h1>
          <p>Hola ${safeRecipientName},</p>
      <p>Tu alta ha sido aprobada. Abre este enlace temporal para definir tu contraseña inicial:</p>
          <p>
            <a
              href="${safeActivationLink}"
              style="display: inline-block; padding: 12px 18px; background: #d61f26; color: #ffffff; text-decoration: none; border-radius: 999px; font-weight: 700;"
            >
              Activar cuenta
            </a>
          </p>
          <p>El enlace caduca el <strong>${safeExpiresLabel}</strong>.</p>
          <p>Si no esperabas este correo, avisa a administracion.</p>
          <p style="margin-top: 24px;">Grupo Scout Al-Kazires 462</p>
        </div>
      `
    });

    console.info("[mail] password setup accepted", {
      to: maskedRecipient,
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response
    });
  } catch (error) {
    console.error("[mail] password setup failed", {
      to: maskedRecipient,
      code: error?.code,
      response: error?.response,
      responseCode: error?.responseCode,
      command: error?.command,
      message: error instanceof Error ? error.message : String(error)
    });
    throw error;
  }
}
