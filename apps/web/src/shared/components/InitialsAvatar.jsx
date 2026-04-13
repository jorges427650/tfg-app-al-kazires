/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/shared/components/InitialsAvatar.jsx
 * Modulo principal: src/shared
 * Rol del fichero: Componente React reutilizable del dominio shared frontend. Encapsula la UI y la interaccion principal asociada a initials avatar.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - getInitials()
 * - getInitialsAvatarStyle()
 * - InitialsAvatar()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
const AVATAR_TONES = [
  {
    background: "linear-gradient(145deg, #d61f26, #8f2f24)",
    color: "#ffffff"
  },
  {
    background: "linear-gradient(145deg, #0f766e, #155e75)",
    color: "#ffffff"
  },
  {
    background: "linear-gradient(145deg, #1d4ed8, #1e3a8a)",
    color: "#ffffff"
  },
  {
    background: "linear-gradient(145deg, #b45309, #7c2d12)",
    color: "#ffffff"
  },
  {
    background: "linear-gradient(145deg, #166534, #14532d)",
    color: "#ffffff"
  },
  {
    background: "linear-gradient(145deg, #0f172a, #334155)",
    color: "#ffffff"
  }
];

function hashSeed(value) {
  return Array.from(String(value ?? "")).reduce(
    (accumulator, character) => accumulator * 31 + character.charCodeAt(0),
    7
  );
}

export function getInitials(fullName, fallback = "AK") {
  const parts = String(fullName ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length) {
    return fallback;
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function getInitialsAvatarStyle(seed) {
  const toneIndex = Math.abs(hashSeed(seed)) % AVATAR_TONES.length;
  return AVATAR_TONES[toneIndex];
}

export function InitialsAvatar({ fullName, className = "", fallback = "AK", ariaHidden = true }) {
  const initials = getInitials(fullName, fallback);

  return (
    <div className={className} style={getInitialsAvatarStyle(fullName || initials)} aria-hidden={ariaHidden}>
      {initials}
    </div>
  );
}
