/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/config/env.js
 * Modulo principal: server/config
 * Rol del fichero: Validador y normalizador central de variables de entorno. Convierte process.env en contratos tipados reutilizables por backend, MySQL, correo, sesiones y media.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - env
 * - mediaStorageDiagnostics
 * - appConfig
 * - databaseConfig
 * - emailConfig
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRootDir = path.resolve(__dirname, "../..");
const defaultMediaStorageDir = path.join(appRootDir, "storage", "media");

// Normalization helpers keep the rest of the file focused on contracts instead of
// repeating defensive parsing rules for env values.
function normalizeOptionalString(value) {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim().replace(/^['"]|['"]$/g, "");
  return trimmed.length ? trimmed : undefined;
}

function resolveOptionalBoolean(rawValue) {
  if (typeof rawValue !== "string" || !rawValue.trim().length) {
    return null;
  }

  const normalized = rawValue.trim().toLowerCase();

  if (["true", "1", "yes", "on"].includes(normalized)) {
    return true;
  }

  if (["false", "0", "no", "off"].includes(normalized)) {
    return false;
  }

  return null;
}

function normalizePublicBasePath(value, fallback = "/media") {
  if (typeof value !== "string" || !value.trim().length) {
    return fallback;
  }

  const trimmed = value.trim();
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const normalized = withLeadingSlash.replace(/\/+$/, "");

  return normalized.length ? normalized : fallback;
}

function resolveHostingerDomainRootDir() {
  const normalizedAppRootDir = path.normalize(appRootDir);
  const domainsMarker = `${path.sep}domains${path.sep}`;
  const domainsMarkerIndex = normalizedAppRootDir.indexOf(domainsMarker);

  if (domainsMarkerIndex === -1) {
    return null;
  }

  const afterDomainsMarker = normalizedAppRootDir.slice(domainsMarkerIndex + domainsMarker.length);
  const [domainSegment] = afterDomainsMarker.split(path.sep);

  if (!domainSegment) {
    return null;
  }

  const domainRootDir = normalizedAppRootDir.slice(
    0,
    domainsMarkerIndex + domainsMarker.length + domainSegment.length
  );

  if (!domainRootDir) {
    return null;
  }

  return domainRootDir;
}

function resolveHostingerPersistentStorageDir() {
  const domainRootDir = resolveHostingerDomainRootDir();

  if (!domainRootDir) {
    return null;
  }

  return path.join(domainRootDir, "nodejs", "storage", "media");
}

function resolveStorageDirectory(value, nodeEnv) {
  if (typeof value !== "string" || !value.trim().length) {
    if (nodeEnv === "production") {
      const hostingerPersistentStorageDir = resolveHostingerPersistentStorageDir();

      if (hostingerPersistentStorageDir) {
        return hostingerPersistentStorageDir;
      }
    }

    return defaultMediaStorageDir;
  }

  return path.isAbsolute(value) ? path.normalize(value) : path.resolve(appRootDir, value);
}

function isPathWithinDirectory(basePath, candidatePath) {
  const relativePath = path.relative(basePath, candidatePath);
  return relativePath === "" || (!relativePath.startsWith("..") && !path.isAbsolute(relativePath));
}

// The schema is the single source of truth for runtime configuration.
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  APP_URL: z.string().optional(),
  MEDIA_STORAGE_DIR: z.string().optional(),
  MEDIA_PUBLIC_BASE_URL: z.string().optional(),
  TRUST_PROXY: z.string().optional(),
  CRON_SECRET: z.string().min(16).optional(),
  SESSION_COOKIE_NAME: z.string().min(1).default("__Host-akz_rt"),
  PASSWORD_RESET_TTL_MINUTES: z.coerce.number().int().min(10).max(120).default(30),
  DB_SOCKET_PATH: z.string().min(1).optional(),
  SMTP_HOST: z.string().min(1).optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.coerce.boolean().default(false),
  SMTP_USER: z.string().min(1).optional(),
  SMTP_PASSWORD: z.string().min(1).optional(),
  SMTP_FROM: z.string().min(1).optional(),
  EMAIL_PIN_TTL_MINUTES: z.coerce.number().int().min(5).max(30).default(10),
  EMAIL_PIN_MAX_ATTEMPTS: z.coerce.number().int().min(3).max(10).default(5),
  EMAIL_PIN_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().min(30).max(300).default(60),
  DB_HOST: z.string().min(1).optional(),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_NAME: z.string().min(1).optional(),
  DB_USER: z.string().min(1).optional(),
  DB_PASSWORD: z.string().min(1).optional(),
  DB_SSL: z.string().optional(),
  DB_SSL_REJECT_UNAUTHORIZED: z.string().optional(),
  DB_SSL_CA_PATH: z.string().optional(),
  DB_SSL_CERT_PATH: z.string().optional(),
  DB_SSL_KEY_PATH: z.string().optional(),
  DB_SSL_MIN_VERSION: z.enum(["TLSv1.2", "TLSv1.3"]).default("TLSv1.2"),
  DB_CONNECTION_LIMIT: z.coerce.number().int().positive().default(10),
  DB_CONNECT_TIMEOUT_MS: z.coerce.number().int().positive().default(10000),
  EVENT_STREAM_MAX_CONNECTIONS_TOTAL: z.coerce.number().int().positive().default(250),
  EVENT_STREAM_MAX_CONNECTIONS_PER_IP: z.coerce.number().int().positive().default(10),
  EVENT_STREAM_MAX_CONNECTIONS_PER_USER: z.coerce.number().int().positive().default(6),
  EVENT_STREAM_MAX_CONNECTIONS_PER_SESSION: z.coerce.number().int().positive().default(3),
  EVENT_STREAM_MAX_DURATION_SECONDS: z.coerce.number().int().min(60).max(3600).default(900),
  EVENT_MEDIA_RETENTION_DAYS: z.coerce.number().int().min(30).max(3650).default(365),
  EVENT_MEDIA_CLEANUP_INTERVAL_HOURS: z.coerce.number().int().min(1).max(168).default(24),
  EVENT_MEDIA_CLEANUP_STARTUP_DELAY_SECONDS: z.coerce.number().int().min(0).max(3600).default(60),
  NOTIFICATION_REMINDER_INTERVAL_MINUTES: z.coerce.number().int().min(1).max(180).default(10),
  NOTIFICATION_REMINDER_STARTUP_DELAY_SECONDS: z.coerce.number().int().min(0).max(3600).default(45),
  PUSH_VAPID_SUBJECT: z.string().min(1).optional(),
  PUSH_VAPID_PUBLIC_KEY: z.string().min(1).optional(),
  PUSH_VAPID_PRIVATE_KEY: z.string().min(1).optional()
});

function resolveTrustProxySetting(rawValue, nodeEnv) {
  if (typeof rawValue !== "string" || !rawValue.trim().length) {
    return nodeEnv === "production" ? 1 : false;
  }

  const normalized = rawValue.trim().toLowerCase();

  if (normalized === "false" || normalized === "off" || normalized === "no") {
    return false;
  }

  if (normalized === "true" || normalized === "on" || normalized === "yes") {
    return true;
  }

  const parsedNumber = Number.parseInt(normalized, 10);

  if (String(parsedNumber) === normalized && parsedNumber >= 0) {
    return parsedNumber;
  }

  if (normalized.includes(",")) {
    return rawValue
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
  }

  return rawValue.trim();
}

// Sanitize string-shaped variables before handing them to Zod so validation works
// with Hostinger-style quoting and empty values.
const sanitizedProcessEnv = {
  ...process.env,
  APP_URL: normalizeOptionalString(process.env.APP_URL),
  MEDIA_STORAGE_DIR: normalizeOptionalString(process.env.MEDIA_STORAGE_DIR),
  MEDIA_PUBLIC_BASE_URL: normalizeOptionalString(process.env.MEDIA_PUBLIC_BASE_URL),
  TRUST_PROXY: normalizeOptionalString(process.env.TRUST_PROXY),
  CRON_SECRET: normalizeOptionalString(process.env.CRON_SECRET),
  SESSION_COOKIE_NAME: normalizeOptionalString(process.env.SESSION_COOKIE_NAME),
  SMTP_HOST: normalizeOptionalString(process.env.SMTP_HOST),
  SMTP_USER: normalizeOptionalString(process.env.SMTP_USER),
  SMTP_PASSWORD: normalizeOptionalString(process.env.SMTP_PASSWORD),
  SMTP_FROM: normalizeOptionalString(process.env.SMTP_FROM),
  DB_SOCKET_PATH: normalizeOptionalString(process.env.DB_SOCKET_PATH),
  DB_HOST: normalizeOptionalString(process.env.DB_HOST),
  DB_NAME: normalizeOptionalString(process.env.DB_NAME),
  DB_USER: normalizeOptionalString(process.env.DB_USER),
  DB_PASSWORD: normalizeOptionalString(process.env.DB_PASSWORD),
  DB_SSL: normalizeOptionalString(process.env.DB_SSL),
  DB_SSL_REJECT_UNAUTHORIZED: normalizeOptionalString(process.env.DB_SSL_REJECT_UNAUTHORIZED),
  DB_SSL_CA_PATH: normalizeOptionalString(process.env.DB_SSL_CA_PATH),
  DB_SSL_CERT_PATH: normalizeOptionalString(process.env.DB_SSL_CERT_PATH),
  DB_SSL_KEY_PATH: normalizeOptionalString(process.env.DB_SSL_KEY_PATH),
  PUSH_VAPID_SUBJECT: normalizeOptionalString(process.env.PUSH_VAPID_SUBJECT),
  PUSH_VAPID_PUBLIC_KEY: normalizeOptionalString(process.env.PUSH_VAPID_PUBLIC_KEY),
  PUSH_VAPID_PRIVATE_KEY: normalizeOptionalString(process.env.PUSH_VAPID_PRIVATE_KEY)
};

const parsedEnv = envSchema.safeParse(sanitizedProcessEnv);

if (!parsedEnv.success) {
  const issues = parsedEnv.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(`Invalid server environment configuration:\n${issues}`);
}

const databaseConfigured = Boolean(
  (parsedEnv.data.DB_HOST || parsedEnv.data.DB_SOCKET_PATH) &&
    parsedEnv.data.DB_NAME &&
    parsedEnv.data.DB_USER &&
    parsedEnv.data.DB_PASSWORD
);

const emailConfigured = Boolean(
  parsedEnv.data.SMTP_HOST &&
    parsedEnv.data.SMTP_USER &&
    parsedEnv.data.SMTP_PASSWORD &&
    parsedEnv.data.SMTP_FROM
);

const parsedAppUrl = z.string().url().safeParse(parsedEnv.data.APP_URL);
const resolvedAppUrl = parsedAppUrl.success ? parsedAppUrl.data : `http://localhost:${parsedEnv.data.PORT}`;
const resolvedMediaStorageDir = resolveStorageDirectory(
  parsedEnv.data.MEDIA_STORAGE_DIR,
  parsedEnv.data.NODE_ENV
);
const resolvedLegacyMediaStorageDir = defaultMediaStorageDir;
const resolvedMediaFallbackStorageDir =
  path.normalize(resolvedMediaStorageDir) === path.normalize(resolvedLegacyMediaStorageDir)
    ? null
    : resolvedLegacyMediaStorageDir;
const resolvedMediaPublicBaseUrl = normalizePublicBasePath(parsedEnv.data.MEDIA_PUBLIC_BASE_URL);
const resolvedHostingerDomainRootDir = resolveHostingerDomainRootDir();
const resolvedHostingerPersistentStorageDir = resolveHostingerPersistentStorageDir();
const mediaStorageWithinAppRoot = isPathWithinDirectory(appRootDir, resolvedMediaStorageDir);
const mediaStorageUsesHostingerPersistentPath = Boolean(
  resolvedHostingerPersistentStorageDir &&
    path.normalize(resolvedMediaStorageDir) === path.normalize(resolvedHostingerPersistentStorageDir)
);
const mediaStorageLooksPersistent = mediaStorageUsesHostingerPersistentPath || !mediaStorageWithinAppRoot;

if (
  parsedEnv.data.NODE_ENV === "production" &&
  !parsedEnv.data.MEDIA_STORAGE_DIR &&
  mediaStorageWithinAppRoot
) {
  console.warn(
    `[env] MEDIA_STORAGE_DIR is not set in production. Managed uploads will use "${resolvedMediaStorageDir}" and may be lost on redeploys or build rotations. Configure a persistent directory such as "/home/<user>/domains/<domain>/nodejs/storage/media".`
  );
}

// Exported config objects are the only supported way to consume environment
// settings from the rest of the backend.
export const env = parsedEnv.data;
export const mediaStorageDiagnostics = {
  appRootDir,
  storageDir: resolvedMediaStorageDir,
  fallbackStorageDir: resolvedMediaFallbackStorageDir,
  legacyBuildStorageDir: resolvedLegacyMediaStorageDir,
  publicBaseUrl: resolvedMediaPublicBaseUrl,
  configuredViaEnv: Boolean(parsedEnv.data.MEDIA_STORAGE_DIR),
  hostingerDomainRootDir: resolvedHostingerDomainRootDir,
  hostingerPersistentStorageDir: resolvedHostingerPersistentStorageDir,
  withinAppRoot: mediaStorageWithinAppRoot,
  usesHostingerPersistentStorageDir: mediaStorageUsesHostingerPersistentPath,
  looksPersistent: mediaStorageLooksPersistent
};

export const appConfig = {
  nodeEnv: env.NODE_ENV,
  isProduction: env.NODE_ENV === "production",
  isDevelopment: env.NODE_ENV === "development",
  port: env.PORT,
  appUrl: resolvedAppUrl,
  mediaStorageDir: resolvedMediaStorageDir,
  mediaFallbackStorageDir: resolvedMediaFallbackStorageDir,
  mediaPublicBaseUrl: resolvedMediaPublicBaseUrl,
  trustProxy: resolveTrustProxySetting(env.TRUST_PROXY, env.NODE_ENV),
  sessionCookieName: env.SESSION_COOKIE_NAME,
  cronSecret: env.CRON_SECRET ?? null,
  passwordResetTtlMinutes: env.PASSWORD_RESET_TTL_MINUTES,
  emailPinTtlMinutes: env.EMAIL_PIN_TTL_MINUTES,
  emailPinMaxAttempts: env.EMAIL_PIN_MAX_ATTEMPTS,
  emailPinResendCooldownSeconds: env.EMAIL_PIN_RESEND_COOLDOWN_SECONDS,
  eventStreamMaxConnectionsTotal: env.EVENT_STREAM_MAX_CONNECTIONS_TOTAL,
  eventStreamMaxConnectionsPerIp: env.EVENT_STREAM_MAX_CONNECTIONS_PER_IP,
  eventStreamMaxConnectionsPerUser: env.EVENT_STREAM_MAX_CONNECTIONS_PER_USER,
  eventStreamMaxConnectionsPerSession: env.EVENT_STREAM_MAX_CONNECTIONS_PER_SESSION,
  eventStreamMaxDurationMs: env.EVENT_STREAM_MAX_DURATION_SECONDS * 1000,
  eventMediaRetentionDays: env.EVENT_MEDIA_RETENTION_DAYS,
  eventMediaCleanupIntervalMs: env.EVENT_MEDIA_CLEANUP_INTERVAL_HOURS * 60 * 60 * 1000,
  eventMediaCleanupStartupDelayMs: env.EVENT_MEDIA_CLEANUP_STARTUP_DELAY_SECONDS * 1000,
  notificationReminderIntervalMs: env.NOTIFICATION_REMINDER_INTERVAL_MINUTES * 60 * 1000,
  notificationReminderStartupDelayMs: env.NOTIFICATION_REMINDER_STARTUP_DELAY_SECONDS * 1000
};

export const databaseConfig = {
  nodeEnv: env.NODE_ENV,
  configured: databaseConfigured,
  socketPath: env.DB_SOCKET_PATH ?? "",
  host: env.DB_HOST ?? "",
  port: env.DB_PORT,
  name: env.DB_NAME ?? "",
  user: env.DB_USER ?? "",
  password: env.DB_PASSWORD ?? "",
  sslEnabled: resolveOptionalBoolean(env.DB_SSL),
  sslRejectUnauthorized: resolveOptionalBoolean(env.DB_SSL_REJECT_UNAUTHORIZED),
  sslCaPath: env.DB_SSL_CA_PATH ?? "",
  sslCertPath: env.DB_SSL_CERT_PATH ?? "",
  sslKeyPath: env.DB_SSL_KEY_PATH ?? "",
  sslMinVersion: env.DB_SSL_MIN_VERSION,
  connectionLimit: env.DB_CONNECTION_LIMIT,
  connectTimeoutMs: env.DB_CONNECT_TIMEOUT_MS
};

export const emailConfig = {
  configured: emailConfigured,
  host: env.SMTP_HOST ?? "",
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  user: env.SMTP_USER ?? "",
  password: env.SMTP_PASSWORD ?? "",
  from: env.SMTP_FROM ?? ""
};

export const pushConfig = {
  configured: Boolean(
    env.PUSH_VAPID_PUBLIC_KEY &&
      env.PUSH_VAPID_PRIVATE_KEY &&
      (env.PUSH_VAPID_SUBJECT || resolvedAppUrl)
  ),
  subject: env.PUSH_VAPID_SUBJECT ?? resolvedAppUrl,
  publicKey: env.PUSH_VAPID_PUBLIC_KEY ?? "",
  privateKey: env.PUSH_VAPID_PRIVATE_KEY ?? ""
};
