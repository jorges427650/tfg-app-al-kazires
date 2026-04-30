git p<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/security/security_best_practices_report.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con security best practices report.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Security Best Practices Report
- Executive Summary
- Controls Verified In Code
- Remaining Operational Risks
- Validation Snapshot
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Security Best Practices Report

Date: 2026-04-13  
Scope: `apps/web` (`React + Vite + Express + MariaDB/MySQL`)

## Executive Summary

The project is in a materially stronger security position than the earlier prebeta cuts:

- cookie-backed sessions are established server-side,
- state-changing requests are protected with origin and request-intent checks,
- auth-sensitive routes are rate limited,
- managed media is now validated by declared MIME, decoded size and binary signature,
- production dependencies are currently clean under `npm audit --omit=dev`,
- the backend tree no longer exposes legacy `server/auth` wrapper files that blurred real subdomains.

The main remaining security gaps are no longer basic code defects. They are mostly operational:

- the reviewed Hostinger database user still has broad privileges on the target schema,
- MFA is not yet enforced for privileged roles,
- legal/compliance texts in the app are still provisional.

## Controls Verified In Code

### 1. Session and cookie posture

Current state:

- sessions stay on the backend,
- cookies are `HttpOnly`,
- production cookies are `Secure`,
- `SameSite=Lax` is enforced,
- logout and password reset revoke prior session state.

Evidence:

- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\auth\session\routes.js`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\auth\session\cookies.js`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\auth\session\repository.js`

### 2. Mutation protection and request origin enforcement

Current state:

- sensitive mutations require trusted origin context,
- the SPA sends an explicit request-intent header for mutations,
- the backend validates request origin and fetch metadata before allowing state changes.

Evidence:

- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\app.js`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\security\requestOrigin.js`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\src\shared\api\fetchJson.js`

### 3. Rate limiting on sensitive auth flows

Current state:

- login, signup PIN, setup, reset and admin review flows are rate limited,
- the limits are centralized instead of scattered per route.

Evidence:

- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\security\rateLimits.js`

### 4. Safer Express boundary defaults

Current state:

- `helmet` is enabled,
- body size is bounded,
- sensitive auth and health responses use `no-store`,
- malformed JSON is normalized through a controlled error path.

Evidence:

- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\app.js`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\security\securityHeaders.js`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\security\noStore.js`

### 5. Managed media hardening

Current state:

- images are no longer trusted only by the `data:image/...` prefix,
- the backend estimates decoded payload size before materializing,
- oversized payloads are rejected,
- binary signatures are checked for `png`, `jpg` and `webp`.

Evidence:

- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\media\mediaStorage.js`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\media\mediaStorage.test.js`

### 6. Lower ambiguity in backend architecture

Current state:

- legacy wrapper files under `server/auth` root were removed,
- the architecture check now blocks their reintroduction,
- backend intent is clearer and the risk of stale imports is lower.

Evidence:

- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\scripts\check-architecture.js`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\auth\authorization\`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\auth\session\`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\auth\signup\`

### 7. Supply-chain posture validated for production deps

Current state:

- `npm audit --omit=dev` reports `0` vulnerabilities after the dependency cleanup already applied in the repo,
- PWA cache behavior is more deterministic with outdated caches cleaned and new workers claiming clients promptly.

Evidence:

- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\package.json`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\package-lock.json`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\vite.config.js`

## Remaining Operational Risks

### SEC-OP-001 Medium - The reviewed database user still has broad privileges

Why it matters:

- on the reviewed Hostinger environment, the database user used for administration currently has `ALL PRIVILEGES` on the project schema,
- if the same user is reused by the runtime app, the production blast radius is wider than necessary.

Evidence:

- `SHOW GRANTS FOR CURRENT_USER()` executed on the production application schema on 2026-04-13

Recommendation:

- keep one user for migrations/DDL,
- create a second runtime user limited to `SELECT`, `INSERT`, `UPDATE`, `DELETE`,
- update Hostinger env vars so the app does not run with the migration account.

### SEC-OP-002 Medium - MFA is still missing for privileged accounts

Why it matters:

- session and password controls are stronger now, but privileged roles still rely on single-factor authentication.

Evidence:

- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\server\auth\session\routes.js`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\src\auth\pages\PasswordSetupPage.jsx`

Recommendation:

- enforce MFA at least for `ADMIN`, and ideally for `COORD_GRUPO` and `MERCH`.

### SEC-OP-003 Low/Medium - Legal texts are still provisional

Why it matters:

- the technical acceptance flow exists, but the final legal wording shown in the product still needs external validation.

Evidence:

- `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web\src\shared\pages\LegalPage.jsx`
- `C:\Dev\Codigos\Scouts\Al-Kazires-App\doc\legal\`

Recommendation:

- close the legal review before treating the app as a final production release.

## Validation Snapshot

Validated during this review:

- `npm.cmd run build`
- `npm.cmd run test:server`
- `npm.cmd run arch:check`
- `npm.cmd audit --omit=dev --json`
- remote MariaDB review on Hostinger over IPv6, including schema, indexes, migrations and grants

Current result:

- build: OK
- server tests: OK
- architecture guardrail: OK
- production dependency audit: 0 vulnerabilities
- remote schema cleanup migration `20260413113000`: applied successfully
