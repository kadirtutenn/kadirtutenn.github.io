# Security

Owner-only site: one admin (the owner), no registration, no user-generated content, no contact/lead forms.

## Assets
Admin session, CMS content integrity, DB/Blob credentials, AI provider keys, backups (full export).

## Threats and controls
| Threat | Control |
|---|---|
| Anonymous access to admin | `src/proxy.ts` denies `/admin/**` and `/api/admin/**` without a session cookie (optimistic); every page, Server Action and route handler re-checks via `requireAdmin()`/`getAdmin()` (DB session + `ADMIN_EMAIL` owner match). Deny by default: no `ADMIN_EMAIL` means no admin. `tests/security/authz.test.ts` covers every admin action/route. |
| Account takeover / brute force | Better Auth (ADR-1): scrypt hashing, DB-backed rate limits (`auth_rate_limit`), generic errors, sign-up disabled (`disableSignUp`). TOTP 2FA with backup codes and passkeys (`/admin/security`). |
| Stolen session | DB sessions: list and revoke at `/admin/security`; httpOnly, SameSite=Lax, Secure in production; no-store on admin/auth responses. |
| CSRF | Server Actions' Origin check; Better Auth origin check (`trustedOrigins` = `BETTER_AUTH_URL`); SameSite cookies. |
| XSS | Markdown rendered through a sanitizer (`tests/security/markdown-xss.test.ts`); CSP `default-src 'self'`, `script-src-attr 'none'`, `object-src 'none'`, `frame-ancestors 'none'`. Residual: `script-src` keeps `'unsafe-inline'` because nonces force dynamic rendering and App Router inline payloads vary per page; mitigated by sanitization and attr-handler ban. |
| Malicious upload | `src/server/assets.ts` / `src/lib/storage.ts`: size cap, allow-listed MIME validated against magic bytes, server-generated names, SVG/HTML rejected (`tests/security/uploads.test.ts`). |
| Draft/unpublished leakage | Public queries filter on published status and publish time (`tests/security/visibility.test.ts`). |
| Clickjacking / sniffing / downgrade | `X-Frame-Options`, `nosniff`, HSTS (prod), strict Referrer-Policy, restrictive Permissions-Policy, COOP. |
| Unsafe prod config | `scripts/check-prod-config.ts` (run in deploy pipeline): TLS DB, strong secret, https URL, owner email set, no local hosts. |
| Vulnerable deps / leaked secrets | CI: `npm audit`, gitleaks, CodeQL (`.github/workflows/security.yml`). |
| Open redirect after login | `safeNext` allows only same-origin `/admin/**` paths. |

## Operations
- Provision owner: `npx tsx scripts/create-admin.ts` (`ADMIN_EMAIL` + `ADMIN_PASSWORD` passed inline once; never stored).
- Env: `DATABASE_URL`, `BETTER_AUTH_SECRET` (>=32 chars), `BETTER_AUTH_URL`, `ADMIN_EMAIL`, `BLOB_READ_WRITE_TOKEN`, `NEXT_PUBLIC_SITE_URL`.
- Lost 2FA device: use a backup code, or re-run create-admin (resets the password and revokes all sessions; 2FA is kept, so delete the `two_factor` row in the DB to disable it).

## Out of scope
Physical access to the owner's devices, compromise of the hosting account, upstream vulnerabilities not yet disclosed.
