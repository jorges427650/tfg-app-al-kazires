/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/session/routes.js
 * Modulo principal: server/auth/session
 * Rol del fichero: Router Express del dominio sesion backend. Declara endpoints HTTP, validacion de entrada, permisos y respuestas normalizadas.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/domain/access/roleAccess.js
 * - apps/web/server/http/routeToolkit.js
 * - apps/web/server/auth/authorization/guards.js
 * - apps/web/server/auth/session/repository.js
 * - apps/web/server/auth/session/schema.js
 * - apps/web/server/auth/password-reset/passwordSecurity.js
 * - apps/web/server/auth/session/cookies.js
 * - apps/web/server/auth/session/clientContext.js
 *
 * Puntos de entrada / bloques principales:
 * - GET /session
 * - POST /login/password
 * - POST /password/setup
 * - POST /password/reset/request
 * - POST /password/reset/complete
 * - POST /logout
 * - POST /password/change
 * - PATCH /me/profile
 * - GET /me/profile-media
 * - GET /me/activity
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { Router } from "express";
import { ADMIN_PANEL_ROLE_CODES } from "../../../domain/access/roleAccess.js";
import {
  createRouteHandler,
  sendJson
} from "../../http/routeToolkit.js";
import {
  attachAuthSession,
  requireAuthenticatedSession,
  requireRole
} from "../authorization/guards.js";
import {
  changePasswordForAuthenticatedUser,
  deleteUserForAdmin,
  getOwnProfileMediaForUser,
  getSessionFromToken,
  listActiveSessionsForUser,
  listUsersForAdmin,
  loginWithPasswordAndRemember,
  requestPasswordReset,
  revokeOtherSessionsForUser,
  revokeSessionByToken,
  revokeSessionForUser,
  resetPasswordAndCreateSession,
  setupPasswordAndCreateSession,
  updateOwnNotificationPreferencesForUser,
  updateOwnProfileForUser,
  updateUserOperationalStatusForAdmin,
  updateUserRolesForAdmin,
  updateUserSectionForAdmin
} from "./repository.js";
import {
  adminUserIdParamsSchema,
  adminUsersQuerySchema,
  changeOwnPasswordSchema,
  loginWithPasswordSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
  sessionIdParamsSchema,
  setupPasswordSchema,
  updateAdminUserOperationalStatusSchema,
  updateAdminUserRolesSchema,
  updateAdminUserSectionSchema,
  updateOwnNotificationPreferencesSchema,
  updateOwnProfileSchema
} from "./schema.js";
import { hashPassword, verifyPassword } from "../password-reset/passwordSecurity.js";
import {
  clearSessionCookie,
  readCookieValue,
  setSessionCookie
} from "./cookies.js";
import { getSessionClientContext } from "./clientContext.js";
import { sendPasswordResetEmail } from "../../notifications/emailSender.js";
import {
  loginRateLimit,
  passwordChangeRateLimit,
  passwordResetCompleteRateLimit,
  passwordResetRequestRateLimit,
  passwordSetupRateLimit
} from "../../security/rateLimits.js";
import {
  getProfileActivityForUser,
  getWalletSnapshotForUser
} from "../../wallet/walletRepository.js";

export const authSessionRouter = Router();

const authenticatedGuards = [attachAuthSession, requireAuthenticatedSession];
const adminGuards = [...authenticatedGuards, requireRole(ADMIN_PANEL_ROLE_CODES)];

function getRequestSessionContext(req) {
  return getSessionClientContext(req);
}

function readSessionFromRequest(req, sessionToken = readCookieValue(req)) {
  return getSessionFromToken(sessionToken, {
    sessionContext: getRequestSessionContext(req)
  });
}

authSessionRouter.get(
  "/session",
  createRouteHandler(
    {
      fallbackCode: "AUTH_SESSION_READ_ERROR",
      fallbackMessage: "No se pudo recuperar la sesion actual."
    },
    async (req, res) => {
      const session = await readSessionFromRequest(req);

      sendJson(res, {
        data: {
          session
        }
      });
    }
  )
);

authSessionRouter.post(
  "/login/password",
  loginRateLimit,
  createRouteHandler(
    {
      fallbackCode: "AUTH_LOGIN_ERROR",
      fallbackMessage: "No se pudo iniciar sesion."
    },
    async (req, res) => {
      const payload = loginWithPasswordSchema.parse(req.body ?? {});
      const result = await loginWithPasswordAndRemember({
        email: payload.email,
        password: payload.password,
        rememberMe: payload.rememberMe,
        verifyPassword,
        sessionContext: getRequestSessionContext(req)
      });

      setSessionCookie(res, result.sessionToken, result.maxAgeSeconds);

      sendJson(res, {
        message: "Sesion iniciada correctamente.",
        data: {
          session: result.session
        }
      });
    }
  )
);

authSessionRouter.post(
  "/password/setup",
  passwordSetupRateLimit,
  createRouteHandler(
    {
      fallbackCode: "AUTH_PASSWORD_SETUP_ERROR",
      fallbackMessage: "No se pudo completar la activacion de la cuenta."
    },
    async (req, res) => {
      const payload = setupPasswordSchema.parse(req.body ?? {});
      const passwordHash = await hashPassword(payload.password);
      const result = await setupPasswordAndCreateSession({
        token: payload.token,
        passwordHash,
        rememberMe: payload.rememberMe,
        sessionContext: getRequestSessionContext(req)
      });

      setSessionCookie(res, result.sessionToken, result.maxAgeSeconds);

      sendJson(res, {
        message: "Contrasena configurada y sesion iniciada correctamente.",
        data: {
          session: result.session
        }
      });
    }
  )
);

authSessionRouter.post(
  "/password/reset/request",
  passwordResetRequestRateLimit,
  createRouteHandler(
    {
      fallbackCode: "AUTH_PASSWORD_RESET_REQUEST_ERROR",
      fallbackMessage: "No se pudo procesar la solicitud de recuperacion."
    },
    async (req, res) => {
      const payload = requestPasswordResetSchema.parse(req.body ?? {});

      await requestPasswordReset({
        email: payload.email,
        sendEmail: sendPasswordResetEmail
      });

      sendJson(res, {
        status: 202,
        message:
          "Si existe una cuenta activa asociada a ese correo, te enviaremos un enlace temporal para restablecer la contrasena."
      });
    }
  )
);

authSessionRouter.post(
  "/password/reset/complete",
  passwordResetCompleteRateLimit,
  createRouteHandler(
    {
      fallbackCode: "AUTH_PASSWORD_RESET_COMPLETE_ERROR",
      fallbackMessage: "No se pudo restablecer la contrasena."
    },
    async (req, res) => {
      const payload = resetPasswordSchema.parse(req.body ?? {});
      const passwordHash = await hashPassword(payload.password);
      const result = await resetPasswordAndCreateSession({
        token: payload.token,
        passwordHash,
        rememberMe: payload.rememberMe,
        sessionContext: getRequestSessionContext(req)
      });

      setSessionCookie(res, result.sessionToken, result.maxAgeSeconds);

      sendJson(res, {
        message: "Contrasena restablecida y sesion iniciada correctamente.",
        data: {
          session: result.session
        }
      });
    }
  )
);

authSessionRouter.post(
  "/logout",
  createRouteHandler(
    {
      fallbackCode: "AUTH_LOGOUT_ERROR",
      fallbackMessage: "No se pudo cerrar la sesion."
    },
    async (req, res) => {
      const sessionToken = readCookieValue(req);

      await revokeSessionByToken(sessionToken);
      clearSessionCookie(res);

      sendJson(res, {
        message: "Sesion cerrada correctamente."
      });
    }
  )
);

authSessionRouter.post(
  "/password/change",
  ...authenticatedGuards,
  passwordChangeRateLimit,
  createRouteHandler(
    {
      fallbackCode: "AUTH_PASSWORD_CHANGE_ERROR",
      fallbackMessage: "No se pudo actualizar la contrasena."
    },
    async (req, res) => {
      const payload = changeOwnPasswordSchema.parse(req.body ?? {});
      const passwordHash = await hashPassword(payload.nextPassword);
      const result = await changePasswordForAuthenticatedUser({
        userId: req.authSession?.userId,
        currentPassword: payload.currentPassword,
        nextPasswordHash: passwordHash,
        currentSessionId: req.authSession?.session?.sessionId,
        revokeOtherSessions: payload.revokeOtherSessions,
        verifyPassword
      });

      sendJson(res, {
        message: payload.revokeOtherSessions
          ? "Contrasena actualizada y resto de sesiones cerradas."
          : "Contrasena actualizada correctamente.",
        data: result
      });
    }
  )
);

authSessionRouter.patch(
  "/me/profile",
  ...authenticatedGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_PROFILE_UPDATE_ERROR",
      fallbackMessage: "No se pudo actualizar el perfil."
    },
    async (req, res) => {
      const payload = updateOwnProfileSchema.parse(req.body ?? {});
      const sessionToken = readCookieValue(req);

      await updateOwnProfileForUser({
        userId: req.authSession?.userId,
        profilePhotoDataUrl: payload.profilePhotoDataUrl,
        profileBannerDataUrl: payload.profileBannerDataUrl,
        profileStatusText: payload.profileStatusText
      });

      const [session, profileMedia] = await Promise.all([
        readSessionFromRequest(req, sessionToken),
        getOwnProfileMediaForUser({
          userId: req.authSession?.userId
        })
      ]);

      sendJson(res, {
        message: "Perfil actualizado correctamente.",
        data: {
          session,
          profileMedia
        }
      });
    }
  )
);

authSessionRouter.get(
  "/me/profile-media",
  ...authenticatedGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_PROFILE_MEDIA_READ_ERROR",
      fallbackMessage: "No se pudo recuperar la media del perfil."
    },
    async (req, res) => {
      const profileMedia = await getOwnProfileMediaForUser({
        userId: req.authSession?.userId
      });

      sendJson(res, {
        data: {
          profileMedia
        }
      });
    }
  )
);

authSessionRouter.get(
  "/me/activity",
  ...authenticatedGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_PROFILE_ACTIVITY_READ_ERROR",
      fallbackMessage: "No se pudo recuperar la actividad del perfil."
    },
    async (req, res) => {
      const activity = await getProfileActivityForUser({
        userId: req.authSession?.userId
      });

      sendJson(res, {
        data: {
          activity
        }
      });
    }
  )
);

authSessionRouter.get(
  "/me/wallet",
  ...authenticatedGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_WALLET_READ_ERROR",
      fallbackMessage: "No se pudo recuperar la wallet."
    },
    async (req, res) => {
      const wallet = await getWalletSnapshotForUser({
        userId: req.authSession?.userId
      });

      sendJson(res, {
        data: {
          wallet
        }
      });
    }
  )
);

authSessionRouter.patch(
  "/me/preferences",
  ...authenticatedGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_NOTIFICATION_PREFERENCES_UPDATE_ERROR",
      fallbackMessage: "No se pudieron actualizar las preferencias de notificaciones."
    },
    async (req, res) => {
      const payload = updateOwnNotificationPreferencesSchema.parse(req.body ?? {});
      const sessionToken = readCookieValue(req);

      await updateOwnNotificationPreferencesForUser({
        userId: req.authSession?.userId,
        notificationsEmailEnabled: payload.notificationsEmailEnabled,
        notificationsEventUpdatesEnabled: payload.notificationsEventUpdatesEnabled,
        notificationsMerchUpdatesEnabled: payload.notificationsMerchUpdatesEnabled
      });

      const session = await readSessionFromRequest(req, sessionToken);

      sendJson(res, {
        message: "Preferencias de notificaciones guardadas.",
        data: {
          session
        }
      });
    }
  )
);

authSessionRouter.get(
  "/me/sessions",
  ...authenticatedGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_SESSION_LIST_ERROR",
      fallbackMessage: "No se pudieron recuperar las sesiones abiertas."
    },
    async (req, res) => {
      const items = await listActiveSessionsForUser({
        userId: req.authSession?.userId,
        currentSessionId: req.authSession?.session?.sessionId
      });

      sendJson(res, {
        data: {
          items
        }
      });
    }
  )
);

authSessionRouter.delete(
  "/me/sessions/:sessionId",
  ...authenticatedGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_SESSION_REVOKE_ERROR",
      fallbackMessage: "No se pudo cerrar la sesion seleccionada."
    },
    async (req, res) => {
      const params = sessionIdParamsSchema.parse(req.params ?? {});

      await revokeSessionForUser({
        userId: req.authSession?.userId,
        sessionId: params.sessionId,
        currentSessionId: req.authSession?.session?.sessionId
      });

      sendJson(res, {
        message: "Sesion cerrada en el dispositivo seleccionado."
      });
    }
  )
);

authSessionRouter.post(
  "/me/sessions/revoke-others",
  ...authenticatedGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_SESSION_REVOKE_OTHERS_ERROR",
      fallbackMessage: "No se pudieron cerrar el resto de sesiones."
    },
    async (req, res) => {
      const result = await revokeOtherSessionsForUser({
        userId: req.authSession?.userId,
        currentSessionId: req.authSession?.session?.sessionId
      });

      sendJson(res, {
        message:
          result.revokedSessionCount > 0
            ? "Se han cerrado el resto de sesiones abiertas."
            : "No habia otras sesiones abiertas para cerrar.",
        data: result
      });
    }
  )
);

authSessionRouter.get(
  "/admin/users",
  ...adminGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_ADMIN_USERS_LIST_ERROR",
      fallbackMessage: "No se pudieron recuperar los usuarios."
    },
    async (req, res) => {
      const query = adminUsersQuerySchema.parse(req.query ?? {});
      const items = await listUsersForAdmin({
        limit: query.limit
      });

      sendJson(res, {
        data: {
          items
        }
      });
    }
  )
);

authSessionRouter.patch(
  "/admin/users/:userId/operational-status",
  ...adminGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_ADMIN_USER_OPERATIONAL_STATUS_UPDATE_ERROR",
      fallbackMessage: "No se pudo actualizar el estado operativo."
    },
    async (req, res) => {
      const params = adminUserIdParamsSchema.parse(req.params ?? {});
      const payload = updateAdminUserOperationalStatusSchema.parse(req.body ?? {});

      await updateUserOperationalStatusForAdmin({
        userId: params.userId,
        operationalStatusCode: payload.operationalStatusCode
      });

      sendJson(res, {
        message: "Estado operativo actualizado."
      });
    }
  )
);

authSessionRouter.patch(
  "/admin/users/:userId/roles",
  ...adminGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_ADMIN_USER_ROLES_UPDATE_ERROR",
      fallbackMessage: "No se pudieron actualizar los roles."
    },
    async (req, res) => {
      const params = adminUserIdParamsSchema.parse(req.params ?? {});
      const payload = updateAdminUserRolesSchema.parse(req.body ?? {});

      const result = await updateUserRolesForAdmin({
        userId: params.userId,
        roleCodes: payload.roleCodes,
        currentAdminUserId: req.authSession?.userId
      });

      sendJson(res, {
        message: "Roles actualizados.",
        data: result
      });
    }
  )
);

authSessionRouter.patch(
  "/admin/users/:userId/section",
  ...adminGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_ADMIN_USER_SECTION_UPDATE_ERROR",
      fallbackMessage: "No se pudo actualizar la seccion."
    },
    async (req, res) => {
      const params = adminUserIdParamsSchema.parse(req.params ?? {});
      const payload = updateAdminUserSectionSchema.parse(req.body ?? {});

      await updateUserSectionForAdmin({
        userId: params.userId,
        section: payload.section
      });

      sendJson(res, {
        message: "Seccion actualizada."
      });
    }
  )
);

authSessionRouter.delete(
  "/admin/users/:userId",
  ...adminGuards,
  createRouteHandler(
    {
      fallbackCode: "AUTH_ADMIN_USER_DELETE_ERROR",
      fallbackMessage: "No se pudo eliminar el usuario."
    },
    async (req, res) => {
      const params = adminUserIdParamsSchema.parse(req.params ?? {});

      await deleteUserForAdmin({
        userId: params.userId,
        currentAdminUserId: req.authSession?.userId
      });

      sendJson(res, {
        message: "Usuario eliminado del directorio interno."
      });
    }
  )
);
