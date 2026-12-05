# Deploy (Vercel + Neon)

## 1. Database (Neon)
1. Create a Neon project; copy the **pooled** connection string with `?sslmode=require` -> `DATABASE_URL`.
2. Apply migrations from your machine against it:
   `DATABASE_URL='<neon url>' npm run db:migrate`
3. Optional seed content: `DATABASE_URL='<neon url>' npm run db:seed`

## 2. Vercel project
Import the repo; framework Next.js, defaults for build (`next build`). Set env vars (Production) - see `.env.example`:

| Var | Value |
|---|---|
| `DATABASE_URL` | Neon URL (TLS) |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | `https://your-domain` (bare origin) |
| `NEXT_PUBLIC_SITE_URL` | `https://your-domain` |
| `ADMIN_EMAIL` | owner email |
| `BLOB_READ_WRITE_TOKEN` | auto-set after creating/linking a Blob store (Storage tab) |
| `AI_GATEWAY_API_KEY`, `AI_MODEL`, `AI_BASE_URL` | optional |

## 3. Pre-deploy gate
```
vercel env pull .env.production.local --environment=production
set -a; . ./.env.production.local; set +a
npx tsx scripts/check-prod-config.ts   # exit 1 = fix before deploying
```
(It reads `process.env` only, not files. Don't commit the pulled file.)

## 4. First login
1. `ADMIN_EMAIL=you@x.com ADMIN_PASSWORD='<12+ chars>' DATABASE_URL='<neon url>' npx tsx scripts/create-admin.ts` (prefix with a space to skip shell history).
2. Open `/admin/login`, sign in.
3. Go to `/admin/security`: enable TOTP 2FA, save the backup codes, optionally add a passkey.
Sign-up is disabled; re-running create-admin resets the password and revokes all sessions.

## 5. Backup / restore
- Backup: `npx tsx scripts/backup.ts` (writes `backups/*.json`, keep out of git) or download `/api/admin/export` while signed in. Neon also offers point-in-time restore/branching - use it before risky migrations.
- Restore: import the JSON via `/api/admin/import` (admin UI), or restore a Neon branch/point in time and update `DATABASE_URL`.

## 6. Rollback
- Code: Vercel dashboard -> Deployments -> previous good deployment -> **Promote to Production** (instant).
- Data: Neon restore to a time before the bad migration (migrations are forward-only; take a branch first).
- Smoke after deploy: `/about`, `/sitemap.xml`, `/admin` (should redirect to login).

## E2E (local)
`npm run e2e` starts `next dev -p 3202` and needs a migrated + seeded local DB.
