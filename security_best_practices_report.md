<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: security_best_practices_report.md
Modulo principal: proyecto
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con security best practices report.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/README.md

Puntos de entrada / bloques principales:
- Security Review - 2026-04-10
- Scope
- Findings
- Resolved issue
- [P2] MySQL connections over TCP now negotiate TLS by default in production
- Controls that worked as expected
- Evidence gathered
- Residual hardening ideas
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Security Review - 2026-04-10

## Scope

- Production application: `https://app.al-kazires.org`
- Local code and local runtime validation from `C:\Dev\Codigos\Scouts\Al-Kazires-App\apps\web`
- Auth flow tested end to end with the dedicated mailbox `test@al-kazires.org`

## Findings

No open security findings remained after remediation on 2026-04-10.

## Resolved issue

### [P2] MySQL connections over TCP now negotiate TLS by default in production

The database pool now enables TLS automatically for TCP-based production connections and exposes explicit env controls for certificate material and verification behavior.

Remediation:

- Added TLS-aware DB env configuration in `apps/web/server/config/env.js`
- Added pool SSL option building in `apps/web/server/db/pool.js`
- Added regression coverage in `apps/web/server/db/pool.test.js`
- Documented runtime knobs in `apps/web/.env.example`

Residual note:

- If certificate verification is required in a specific environment, define CA/cert/key material and set `DB_SSL_REJECT_UNAUTHORIZED=true`.

## Controls that worked as expected

- CSP, HSTS, `X-Frame-Options`, `nosniff`, `Permissions-Policy` and `no-store` headers were present on production and local responses.
- Session cookie was issued as `__Host-akz_rt` with `Path=/`, `HttpOnly`, `SameSite=Lax`, `Priority=High` and `Secure`.
- Login and password reset responses were generic and did not disclose whether an account exists.
- Signup PINs are stored hashed with `scrypt`, not in plaintext.
- Session tokens are stored hashed at rest, not in plaintext.
- Authenticated normal users were blocked from admin user management, event creation and merch management routes.
- Mutation endpoints rejected requests missing the custom intent header, requests from an untrusted origin, and requests with hostile fetch metadata.
- Login throttling and PIN throttling were active in production.

## Evidence gathered

- Requested a real signup PIN for `test@al-kazires.org`, retrieved it from the mailbox over IMAP, and completed account verification successfully.
- Verified production login/session/logout and role enforcement with the new test account.
- Re-ran equivalent checks against a local runtime of the current codebase pointed at the same database.
- Queried the database to confirm:
  - the user password is stored as `scrypt$...`
  - session tokens are stored as hashed values
  - the test sessions were revoked on logout

## Residual hardening ideas

- Tighten CSP further by removing `style-src 'unsafe-inline'` when the UI no longer requires inline styles.
- Consider adding explicit database TLS env toggles such as `DB_SSL`, `DB_SSL_CA`, `DB_SSL_REJECT_UNAUTHORIZED`.
- If desired, add automated regression checks for security headers and origin enforcement in server tests.
