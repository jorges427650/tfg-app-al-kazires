/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/src/auth/admin/components/adminUsersDirectoryModel.js
 * Modulo principal: src/auth/admin
 * Rol del fichero: Reglas de filtrado, ordenacion y exportacion del directorio de usuarios.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-28
 *
 * Referencias directas:
 * - apps/web/src/auth/rolePresentation.js
 * - apps/web/src/profile/operationalStatusPresentation.js
 * - apps/web/src/shared/sections/sectionCatalog.js
 *
 * Puntos de entrada / bloques principales:
 * - matchesUserSearch()
 * - sortUsers()
 * - exportUsersToCsv()
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import {
  formatRoleLabel,
  formatRoleList,
  MANAGEABLE_ROLE_OPTIONS,
  ROLE_PRIORITY
} from "../../rolePresentation.js";
import {
  formatOperationalStatusLabel
} from "../../../profile/operationalStatusPresentation.js";
import { formatSectionLabel } from "../../../shared/sections/sectionCatalog.js";
import { downloadCsv } from "../../../shared/utils/csv.js";

export const ROLE_FILTER_OPTIONS = [
  { value: "", label: "Todos los roles" },
  ...MANAGEABLE_ROLE_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label
  }))
];

export const PRESENCE_FILTER_OPTIONS = [
  { value: "", label: "Todas las conexiones" },
  { value: "ONLINE", label: "En linea" },
  { value: "RECENT", label: "Recientes" },
  { value: "OFFLINE", label: "Sin conexion" }
];

export const ROWS_PER_PAGE_OPTIONS = [10, 25, 50];

export function getPrimaryRoleCode(roleCodes) {
  const normalizedRoleCodes = normalizeRoleCodes(roleCodes);

  return (
    ROLE_PRIORITY.find((roleCode) =>
      normalizedRoleCodes.some((currentRoleCode) => String(currentRoleCode).toUpperCase() === roleCode)
    ) ?? normalizedRoleCodes[0] ?? null
  );
}

export function normalizeRoleCodes(roleCodes) {
  return Array.from(
    new Set(
      (Array.isArray(roleCodes) ? roleCodes : [])
        .map((roleCode) => String(roleCode ?? "").trim().toUpperCase())
        .filter(Boolean)
    )
  );
}

export function sortRoleCodes(roleCodes) {
  return [...normalizeRoleCodes(roleCodes)].sort((leftRoleCode, rightRoleCode) => {
    const leftIndex = ROLE_PRIORITY.indexOf(leftRoleCode);
    const rightIndex = ROLE_PRIORITY.indexOf(rightRoleCode);
    const normalizedLeftIndex = leftIndex === -1 ? ROLE_PRIORITY.length : leftIndex;
    const normalizedRightIndex = rightIndex === -1 ? ROLE_PRIORITY.length : rightIndex;

    if (normalizedLeftIndex !== normalizedRightIndex) {
      return normalizedLeftIndex - normalizedRightIndex;
    }

    return leftRoleCode.localeCompare(rightRoleCode, "es", {
      sensitivity: "base"
    });
  });
}

export function areSameRoleSets(leftRoleCodes, rightRoleCodes) {
  const leftNormalizedRoleCodes = sortRoleCodes(leftRoleCodes);
  const rightNormalizedRoleCodes = sortRoleCodes(rightRoleCodes);

  if (leftNormalizedRoleCodes.length !== rightNormalizedRoleCodes.length) {
    return false;
  }

  return leftNormalizedRoleCodes.every(
    (roleCode, index) => roleCode === rightNormalizedRoleCodes[index]
  );
}

export function matchesUserSearch(user, searchValue) {
  const normalizedSearch = String(searchValue ?? "").trim().toLowerCase();

  if (!normalizedSearch) {
    return true;
  }

  return [
    user.fullName,
    user.email,
    user.profileStatusText,
    user.section,
    formatSectionLabel(user.section),
    user.operationalStatusCode,
    formatOperationalStatusLabel(user.operationalStatusCode),
    formatPresenceStatusLabel(user.presenceStatus),
    ...normalizeRoleCodes(user.roleCodes).map((roleCode) => formatRoleLabel(roleCode))
  ]
    .join(" ")
    .toLowerCase()
    .includes(normalizedSearch);
}

export function normalizePresenceStatus(presenceStatus) {
  const normalizedStatus = String(presenceStatus ?? "").trim().toUpperCase();

  return ["ONLINE", "RECENT", "OFFLINE"].includes(normalizedStatus)
    ? normalizedStatus
    : "OFFLINE";
}

export function formatPresenceStatusLabel(presenceStatus) {
  switch (normalizePresenceStatus(presenceStatus)) {
    case "ONLINE":
      return "En linea";
    case "RECENT":
      return "Reciente";
    default:
      return "Sin conexion";
  }
}

export function getPresenceChipClassName(presenceStatus) {
  return `admin-users-presence-chip admin-users-presence-chip-${normalizePresenceStatus(
    presenceStatus
  ).toLowerCase()}`;
}

function formatPresenceCsvValue(user, formatDateTime) {
  const label = formatPresenceStatusLabel(user.presenceStatus);
  const activeSessions = Number(user.activeSessionCount ?? 0);
  const sessionCopy =
    activeSessions > 0
      ? `${activeSessions} sesion${activeSessions === 1 ? "" : "es"} activa${activeSessions === 1 ? "" : "s"}`
      : "Sin sesiones activas";
  const lastSeenCopy = user.activeSessionLastSeenAt
    ? `ultima senal ${formatDateTime(user.activeSessionLastSeenAt)}`
    : "sin senal reciente";

  return `${label} - ${sessionCopy}, ${lastSeenCopy}`;
}

function compareNullableText(leftValue, rightValue) {
  return String(leftValue ?? "").localeCompare(String(rightValue ?? ""), "es", {
    sensitivity: "base"
  });
}

function compareNullableDate(leftValue, rightValue) {
  const leftTimestamp = leftValue ? new Date(leftValue).getTime() : Number.NEGATIVE_INFINITY;
  const rightTimestamp = rightValue ? new Date(rightValue).getTime() : Number.NEGATIVE_INFINITY;
  return leftTimestamp - rightTimestamp;
}

export function sortUsers(users, sortState) {
  const directionFactor = sortState.direction === "desc" ? -1 : 1;

  return [...users].sort((leftUser, rightUser) => {
    let comparison = 0;

    switch (sortState.key) {
      case "email":
        comparison = compareNullableText(leftUser.email, rightUser.email);
        break;
      case "section":
        comparison = compareNullableText(
          formatSectionLabel(leftUser.section),
          formatSectionLabel(rightUser.section)
        );
        break;
      case "operationalStatus":
        comparison = compareNullableText(
          formatOperationalStatusLabel(leftUser.operationalStatusCode),
          formatOperationalStatusLabel(rightUser.operationalStatusCode)
        );
        break;
      case "role":
        comparison = compareNullableText(
          formatRoleLabel(getPrimaryRoleCode(leftUser.roleCodes)),
          formatRoleLabel(getPrimaryRoleCode(rightUser.roleCodes))
        );
        break;
      case "createdAt":
        comparison = compareNullableDate(leftUser.createdAt, rightUser.createdAt);
        break;
      case "lastActiveAt":
        comparison = compareNullableDate(leftUser.lastActiveAt, rightUser.lastActiveAt);
        break;
      case "presence":
        comparison = compareNullableText(
          formatPresenceStatusLabel(leftUser.presenceStatus),
          formatPresenceStatusLabel(rightUser.presenceStatus)
        );
        break;
      default:
        comparison = compareNullableText(leftUser.fullName, rightUser.fullName);
        break;
    }

    if (!comparison) {
      comparison = compareNullableText(leftUser.fullName, rightUser.fullName);
    }

    return comparison * directionFactor;
  });
}

export function buildVisiblePageNumbers(totalPages, currentPage) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  const sortedPages = [...pages].filter((page) => page >= 1 && page <= totalPages).sort((a, b) => a - b);
  const visiblePages = [];

  for (let index = 0; index < sortedPages.length; index += 1) {
    const page = sortedPages[index];
    const previousPage = sortedPages[index - 1];

    if (index > 0 && page - previousPage > 1) {
      visiblePages.push(`ellipsis-${previousPage}-${page}`);
    }

    visiblePages.push(page);
  }

  return visiblePages;
}

export function getOperationalStatusChipClassName(operationalStatusCode) {
  const normalizedStatus = String(operationalStatusCode ?? "").trim().toUpperCase();

  if (normalizedStatus === "INACTIVE") {
    return "admin-user-status-chip admin-user-status-chip-inactive";
  }

  if (normalizedStatus === "PAUSED") {
    return "admin-user-status-chip admin-user-status-chip-paused";
  }

  return "admin-user-status-chip admin-user-status-chip-active";
}

export function getTableRowClassName(user) {
  const normalizedStatus = String(user?.operationalStatusCode ?? "").trim().toUpperCase();

  if (normalizedStatus === "INACTIVE") {
    return "admin-users-table-row admin-users-table-row-inactive";
  }

  if (normalizedStatus === "PAUSED") {
    return "admin-users-table-row admin-users-table-row-paused";
  }

  return "admin-users-table-row";
}

export function hasProfilePhoto(user) {
  return typeof user?.profilePhotoDataUrl === "string" && user.profilePhotoDataUrl.trim().length > 0;
}

export function exportUsersToCsv(users, formatDateTime, formatRelativeDate) {
  downloadCsv({
    fileNamePrefix: "usuarios-al-kazires",
    headers: [
      "Nombre",
      "Email",
      "Seccion",
      "Conexion",
      "Estado",
      "Roles",
      "Alta",
      "Ultima actividad",
      "Frase visible"
    ],
    rows: users.map((user) => [
        user.fullName,
        user.email,
        formatSectionLabel(user.section),
        formatPresenceCsvValue(user, formatDateTime),
        formatOperationalStatusLabel(user.operationalStatusCode),
        formatRoleList(user.roleCodes, ", "),
        formatDateTime(user.createdAt),
        user.lastActiveAt
          ? `${formatRelativeDate(user.lastActiveAt)} (${formatDateTime(user.lastActiveAt)})`
          : "Sin actividad",
        user.profileStatusText || ""
      ])
  });
}
