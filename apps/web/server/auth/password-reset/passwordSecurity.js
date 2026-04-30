/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/auth/password-reset/passwordSecurity.js
 * Modulo principal: server/auth/password-reset
 * Rol del fichero: Archivo de soporte del dominio seguridad de secretos backend. Participa en la implementacion actual de password security.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - hashPassword()
 * - hashOneTimeCode()
 * - verifyPassword()
 * - verifyOneTimeCode()
 * - generateOpaqueToken()
 * - hashOpaqueToken()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

function toBase64Url(value) {
  return Buffer.from(value).toString("base64url");
}

function fromBase64Url(value) {
  return Buffer.from(value, "base64url");
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const derivedKey = await scrypt(password, salt, 64);

  return `scrypt$${toBase64Url(salt)}$${toBase64Url(derivedKey)}`;
}

export async function hashOneTimeCode(code) {
  const salt = randomBytes(16);
  const derivedKey = await scrypt(String(code), salt, 64);

  return `scrypt$${toBase64Url(salt)}$${toBase64Url(derivedKey)}`;
}

export async function verifyPassword(password, passwordHash) {
  if (!passwordHash?.startsWith("scrypt$")) {
    return false;
  }

  const [, encodedSalt, encodedHash] = passwordHash.split("$");

  if (!encodedSalt || !encodedHash) {
    return false;
  }

  const salt = fromBase64Url(encodedSalt);
  const expectedHash = fromBase64Url(encodedHash);
  const candidateHash = await scrypt(password, salt, expectedHash.length);

  if (candidateHash.length !== expectedHash.length) {
    return false;
  }

  return timingSafeEqual(candidateHash, expectedHash);
}

export async function verifyOneTimeCode(code, codeHash) {
  return verifyPassword(String(code), codeHash);
}

export function generateOpaqueToken(size = 32) {
  return randomBytes(size).toString("base64url");
}

export function hashOpaqueToken(token) {
  return createHash("sha256").update(token).digest("base64url");
}
