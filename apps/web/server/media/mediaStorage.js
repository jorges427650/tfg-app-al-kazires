/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/media/mediaStorage.js
 * Modulo principal: server/media
 * Rol del fichero: Archivo de soporte del dominio proyecto. Participa en la implementacion actual de media storage.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/config/env.js
 * - apps/web/server/media/imageReference.js
 *
 * Puntos de entrada / bloques principales:
 * - estimateDecodedImageBytes()
 * - isSupportedManagedImageBuffer()
 * - storeImageDataUrl()
 * - deleteManagedMediaFile()
 * - resolveManagedImageReference()
 * - MAX_MANAGED_IMAGE_BYTES
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { randomUUID } from "node:crypto";
import { constants as fsConstants, promises as fs } from "node:fs";
import path from "node:path";
import { appConfig } from "../config/env.js";
import { isImageDataUrl, isManagedImageReference, normalizeOptionalImageReference } from "./imageReference.js";

const IMAGE_DATA_URL_CAPTURE_PATTERN = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/i;
const IMAGE_EXTENSION_BY_MIME = {
  jpeg: "jpg",
  jpg: "jpg",
  png: "png",
  webp: "webp"
};
export const MAX_MANAGED_IMAGE_BYTES = 512 * 1024;
const MAX_MANAGED_FILE_NAME_BASE_LENGTH = 120;

function hasBufferPrefix(buffer, prefix) {
  if (!Buffer.isBuffer(buffer) || buffer.length < prefix.length) {
    return false;
  }

  return prefix.every((value, index) => buffer[index] === value);
}

function isPngBuffer(buffer) {
  return hasBufferPrefix(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
}

function isJpgBuffer(buffer) {
  return hasBufferPrefix(buffer, [0xff, 0xd8, 0xff]);
}

function isWebpBuffer(buffer) {
  return (
    Buffer.isBuffer(buffer) &&
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  );
}

export function estimateDecodedImageBytes(base64Payload) {
  const normalizedPayload = String(base64Payload ?? "").trim();

  if (!normalizedPayload.length) {
    return 0;
  }

  const paddingLength = normalizedPayload.endsWith("==")
    ? 2
    : normalizedPayload.endsWith("=")
      ? 1
      : 0;

  return Math.max(0, Math.floor((normalizedPayload.length * 3) / 4) - paddingLength);
}

export function isSupportedManagedImageBuffer(imageExtension, imageBuffer) {
  switch (String(imageExtension ?? "").toLowerCase()) {
    case "png":
      return isPngBuffer(imageBuffer);
    case "jpg":
      return isJpgBuffer(imageBuffer);
    case "webp":
      return isWebpBuffer(imageBuffer);
    default:
      return false;
  }
}

function buildManagedPublicPath(category, fileName) {
  const normalizedCategory = String(category ?? "")
    .split("/")
    .map((segment) => segment.trim())
    .filter(Boolean)
    .join("/");

  return `${appConfig.mediaPublicBaseUrl}/${normalizedCategory}/${fileName}`;
}

function normalizeManagedFileNameBase(value) {
  const normalizedValue = String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_MANAGED_FILE_NAME_BASE_LENGTH);

  return normalizedValue || randomUUID();
}

function buildManagedImageFileName(imageExtension, fileNameBase) {
  return `${normalizeManagedFileNameBase(fileNameBase)}.${imageExtension}`;
}

function isPathWithinDirectory(basePath, candidatePath) {
  const relativePath = path.relative(basePath, candidatePath);

  return relativePath === "" || (!relativePath.startsWith("..") && !path.isAbsolute(relativePath));
}

function resolveManagedFilePath(publicPath, storageDir = appConfig.mediaStorageDir) {
  const normalizedValue = normalizeOptionalImageReference(publicPath);

  if (!isManagedImageReference(normalizedValue)) {
    return null;
  }

  const relativePath = path.posix.normalize(
    normalizedValue.slice(appConfig.mediaPublicBaseUrl.length).replace(/^\/+/, "")
  );

  if (!relativePath || relativePath.startsWith("..")) {
    return null;
  }

  const normalizedStorageDir =
    typeof storageDir === "string" && storageDir.trim().length ? path.normalize(storageDir) : null;

  if (!normalizedStorageDir) {
    return null;
  }

  const absolutePath = path.resolve(normalizedStorageDir, ...relativePath.split("/"));

  if (!isPathWithinDirectory(normalizedStorageDir, absolutePath)) {
    return null;
  }

  return absolutePath;
}

function buildManagedStorageDirectories({
  storageDir = appConfig.mediaStorageDir,
  fallbackStorageDir = appConfig.mediaFallbackStorageDir
} = {}) {
  return Array.from(
    new Set(
      [storageDir, fallbackStorageDir]
        .filter((value) => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean)
        .map((value) => path.normalize(value))
    )
  );
}

export async function storeImageDataUrl({ dataUrl, category, fileNameBase = null }) {
  const normalizedDataUrl = normalizeOptionalImageReference(dataUrl);
  const match = IMAGE_DATA_URL_CAPTURE_PATTERN.exec(normalizedDataUrl ?? "");

  if (!match) {
    throw new Error("The provided image reference is not a supported data URL.");
  }

  const imageExtension = IMAGE_EXTENSION_BY_MIME[String(match[1]).toLowerCase()];
  const estimatedImageBytes = estimateDecodedImageBytes(match[2]);

  if (!estimatedImageBytes || estimatedImageBytes > MAX_MANAGED_IMAGE_BYTES) {
    throw new Error("The provided image exceeds the supported managed size limit.");
  }

  const publicPath = buildManagedPublicPath(category, buildManagedImageFileName(imageExtension, fileNameBase));
  const absolutePath = resolveManagedFilePath(publicPath);

  if (!absolutePath) {
    throw new Error("The managed media path could not be resolved.");
  }

  const imageBuffer = Buffer.from(match[2], "base64");

  if (!imageBuffer.length || imageBuffer.length > MAX_MANAGED_IMAGE_BYTES) {
    throw new Error("The provided image exceeds the supported managed size limit.");
  }

  if (!isSupportedManagedImageBuffer(imageExtension, imageBuffer)) {
    throw new Error("The provided image payload does not match the declared image type.");
  }

  await fs.mkdir(path.dirname(absolutePath), {
    recursive: true
  });
  await fs.writeFile(absolutePath, imageBuffer);

  return publicPath;
}

export async function deleteManagedMediaFile(imageReference) {
  const absolutePath = resolveManagedFilePath(imageReference);

  if (!absolutePath) {
    return;
  }

  try {
    await fs.rm(absolutePath, {
      force: true
    });
  } catch (error) {
    if (error?.code !== "ENOENT") {
      throw error;
    }
  }
}

export async function findManagedMediaFilePath(imageReference, options = {}) {
  const managedStorageDirectories = buildManagedStorageDirectories(options);

  for (const managedStorageDirectory of managedStorageDirectories) {
    const absolutePath = resolveManagedFilePath(imageReference, managedStorageDirectory);

    if (!absolutePath) {
      continue;
    }

    try {
      await fs.access(absolutePath, fsConstants.R_OK);
      return absolutePath;
    } catch {}
  }

  return null;
}

export async function hasManagedMediaFile(imageReference, options = {}) {
  return Boolean(await findManagedMediaFilePath(imageReference, options));
}

export async function resolveManagedImageReference({ value, category, fileNameBase = null }) {
  const normalizedValue = normalizeOptionalImageReference(value);

  if (!normalizedValue) {
    return null;
  }

  if (isManagedImageReference(normalizedValue)) {
    return normalizedValue;
  }

  if (!isImageDataUrl(normalizedValue)) {
    throw new Error("Only managed media paths or supported data URLs are allowed.");
  }

  return storeImageDataUrl({
    dataUrl: normalizedValue,
    category,
    fileNameBase
  });
}
