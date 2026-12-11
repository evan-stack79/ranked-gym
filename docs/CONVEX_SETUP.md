# Convex setup — Ranked Gym

**Supabase remains the default runtime.** Do not enable Convex as primary in production until iPhone signoff.

Full architecture: `docs/migrations/supabase-to-convex-plan.md`
Inventory: `docs/migrations/supabase-to-convex-inventory.md`

## What has landed

- `convex/schema.ts` — compatibility schema for Profil, Train, Nutrition, Hydratation (nested in nutrition journal), Sommeil, Streak, file metadata, and migration bookkeeping.
- `convex/auth.ts` + `convex/authPrivateData.ts` — PR-E auth behind `VITE_ENABLE_CONVEX_AUTH` (global password reset, no legacy hash bridge).
- `convex/sync.ts` + `convex/profiles.ts` — PR-F backup/sync + profile/streak read/write behind `VITE_ENABLE_CONVEX_PRIMARY`.
- `convex/nutrition.ts` + `src/services/convexNutritionQueue.ts` — granular meals/water mutations, OFF intermediary, per-user recent/favorite foods; avoids whole-day JSON overwrite during Convex-primary runs.
- `convex/rpc.ts` — PR-G checkins/feed/stats and AI usage reserve/release equivalents with session-based user isolation.
- `convex/files.ts` — private avatar lifecycle on Convex storage (`upload` / `signed download` / `delete`) with owner checks + migration helpers.
- `scripts/migrations/supabase/*.mjs` — PR-I export/import/verify scripts with dry-run fake-data workflow and deterministic id mapping.
- `scripts/migrations/supabase/avatar-storage.mjs` — PR-H Supabase `avatars` bucket inventory + Convex import path (dry-run or execute).
- Adapter: `src/backend/adapter.ts` — `getActiveCloudBackend()` is `'supabase'` unless Convex is configured **and** `VITE_ENABLE_CONVEX_PRIMARY=true`.

## Environment variable names (no secrets)

Client / Vite build:

| Name | Role |
|------|------|
| `VITE_CONVEX_URL` | Convex deployment URL (`https://….convex.cloud`) |
| `VITE_ENABLE_CONVEX_PRIMARY` | Switch domain backup/sync (profile/train/nutrition/sleep/streak) to Convex. Keep unset/`false` until validation. |
| `VITE_ENABLE_CONVEX_AUTH` | Enable Convex auth adapter (PR-E). Keep unset/`false` until auth validation passes. |
| `VITE_PUBLIC_APP_URL` | Public HTTPS origin (already used for password-reset links) |

Convex CLI / backend (local `.env.local` only, never git):

| Name | Role |
|------|------|
| `CONVEX_DEPLOYMENT` | CLI selected deployment |
| `CONVEX_DEPLOY_KEY` | Deploy key |
| `CONVEX_AUTH_SECRET` | Auth signing secret (later phase) |
| `RESEND_API_KEY` | API key for reset emails (Resend HTTP API) |
| `AUTH_EMAIL_FROM` | Sender for app email (Ranked Gym <noreply@mail.rankedgym.app>). Templates `password-reset` (`RESET_LINK`) and `email-confirmation-code` (`CONFIRMATION_CODE`). |
| `CONVEX_AUTH_RESET_REDIRECT_URL` | Reset-mail redirect (later phase) |
| `CONVEX_AUTH_RESET_TOKEN_TTL_MIN` | Reset token TTL (later phase) |
| `CONVEX_AUTH_SESSION_TTL_HOURS` | Session lifetime (optional override) |
| `CONVEX_FILE_SIGNED_URL_TTL_SEC` | Avatar URL TTL (later phase) |
| `MIGRATION_ADMIN_SECRET` | Server-only Convex env + local script env. Gates internal migration/auth-admin functions. Never `VITE_*`. High-entropy, ≥16 chars. |
| `AVIS_BETA_WEBHOOK_URL` | HTTPS endpoint that receives new avis (HMAC-signed JSON). Dashboard only. |
| `AVIS_BETA_WEBHOOK_SECRET` | HMAC-SHA256 secret for `X-Ranked-Gym-Signature`. Dashboard only. |
| `AVIS_BETA_USER_HASH_SALT` | Salt used to hash `userId` in webhook + triage payloads (never raw user ids). |
| `AVIS_BETA_ADMIN_KEY` | Shared secret for admin triage (`listAvisForTriage` / `triageAvis`). Fail-closed if unset. Never `VITE_*`. |

### Ranked Pro Solo v0 (IAP — names only, never commit values)

Dashboard Convex uniquement. Pas de `VITE_*`. Ne pas créer ces secrets depuis un agent ; ne pas `npx convex deploy` pour activer la vente.

| Name | Role |
|------|------|
| `SUBSCRIPTION_DEPLOY_ENV` | `production` (défaut) / `test` / `local`. Refuse sandbox & `localtest.` en production. |
| `APPLE_BUNDLE_ID` | Bundle id attendu dans les JWS (ex. `com.rankedgym.app`) |
| `APPLE_APP_APPLE_ID` | App Apple ID numérique (Server API) |
| `APPLE_IAP_ISSUER_ID` | Issuer ID clé App Store Server API |
| `APPLE_IAP_KEY_ID` | Key ID |
| `APPLE_IAP_PRIVATE_KEY` | PEM clé privée (.p8) — jamais git |
| `APPLE_ROOT_CA_PEMS` | PEMs racines Apple pour ancrage x5c (pas secret, mais config serveur) |
| `APPLE_IAP_SHARED_SECRET` | Shared secret legacy éventuel — non utilisé pour le flux JWS v2 |
| `GOOGLE_PLAY_PACKAGE_NAME` | Package Android |
| `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` | Compte de service Play Developer API |
| `GOOGLE_PLAY_ACCESS_TOKEN` | Bearer OAuth court (ou à dériver du JSON SA en runtime) pour subscriptionsv2 / acknowledge |
| `GOOGLE_RTDN_AUDIENCE` | Audience OIDC exacte du push Pub/Sub |
| `GOOGLE_RTDN_SERVICE_ACCOUNT_EMAIL` | E-mail service account push attendu |
| `SUBSCRIPTION_TOKEN_ENCRYPTION_KEY` | Chiffrement `purchaseToken` Google au repos |

Endpoints HTTP : `/iap/verify`, `/iap/apple/notifications`, `/iap/google/rtdn`.

### Avis bêta webhook payload

`deliverAvisWebhook` POSTs a stable-key JSON body (HMAC over the exact bytes when `AVIS_BETA_WEBHOOK_SECRET` is set). Retries and rate-limiting are unchanged.

| Field | Type | Notes |
|-------|------|--------|
| `id` | string | Convex `avis_beta` id |
| `type` | `"bug" \| "idee" \| "autre"` | |
| `texte` | string | Masked text when insults were masked |
| `page` | string | |
| `version` | string | App version |
| `date` | string | ISO-8601 UTC (`creeLe`) |
| `id_utilisateur_hache` | string | HMAC-SHA256 hex of `userId` with `AVIS_BETA_USER_HASH_SALT` |
| `statut` | string | e.g. `nouveau`, `urgent`, … |
| `signalUrgent` | boolean | Distress flag |
| `signalNiveau` | `1 \| 2 \| null` | 1 = TCA/mal-être, 2 = idées suicidaires, `null` if none |

### Avis bêta admin triage

Public Convex functions gated by `AVIS_BETA_ADMIN_KEY` (constant-time compare; fail-closed if unset). Responses never include raw `userId` or age — only `id_utilisateur_hache`.

List (urgent first, then nouveau; optional `statut` filter; cursor pagination):

```bash
curl -sS "$CONVEX_URL/api/query" \
  -H 'Content-Type: application/json' \
  -d '{
    "path": "avisBeta:listAvisForTriage",
    "args": { "adminKey": "'"$AVIS_BETA_ADMIN_KEY"'", "limit": 20 },
    "format": "json"
  }'
```

Triage mutation (`decision` + `noteTri`, optional `statut` e.g. `"trie"`):

```bash
curl -sS "$CONVEX_URL/api/mutation" \
  -H 'Content-Type: application/json' \
  -d '{
    "path": "avisBeta:triageAvis",
    "args": {
      "adminKey": "'"$AVIS_BETA_ADMIN_KEY"'",
      "avisId": "AVIS_ID",
      "decision": "garde",
      "noteTri": "Suivi humain OK",
      "statut": "trie"
    },
    "format": "json"
  }'
```

Migration scripts (runtime env only):

- `MIGRATION_SUPABASE_URL`
- `MIGRATION_SUPABASE_SERVICE_ROLE_KEY`
- `MIGRATION_CONVEX_URL`
- `MIGRATION_CONVEX_ADMIN_KEY`
- `MIGRATION_ADMIN_SECRET`
- `MIGRATION_RUN_SECRET` (optional; defaults to `MIGRATION_ADMIN_SECRET`)
- `MIGRATION_RUN_ID`

Runtime requirement:

- Node.js `>= 22` (scripts fail early with a clear error under older runtimes).

Copy names from `.env.example`. Leave values empty in git.

## Migration scripts (PR-I)

Always validate migration logic with fake data before touching live credentials:

```bash
npm run migration:supabase:dry-run
```

Live export/import/verify (never commit secrets):

```bash
npm run migration:supabase:export -- --run-id <run-id>
npm run migration:supabase:import -- --input scripts/migrations/artifacts/<run-id>.supabase-export.json --source-sha <git-sha>
npm run migration:supabase:verify -- --bundle scripts/migrations/artifacts/<run-id>.supabase-export.json --import-report scripts/migrations/artifacts/<run-id>.convex-import-report.json
```

Notes:

- `migration:supabase:import` now honors `--run-id` as an explicit override of the bundle run id.
- Artifacts are written with private permissions (`700` dir, `600` files) to reduce exposure of personal data.

## Production runbook (server-side migration, no client backfill dependency)

1. **Freeze writes on the app** (maintenance mode) so Supabase source data is stable during export/import.
2. **Deploy Convex production code first** (required before migration import):

   ```bash
   npx convex deploy
   ```

3. **Set migration-only runtime env** (outside git):
   - `MIGRATION_SUPABASE_URL`
   - `MIGRATION_SUPABASE_SERVICE_ROLE_KEY`
   - `MIGRATION_CONVEX_URL`
   - `MIGRATION_CONVEX_ADMIN_KEY`
   - `MIGRATION_ADMIN_SECRET` (**dedicated value**, distinct from other app secrets)
   - `MIGRATION_RUN_SECRET` (optional; set a distinct run secret when desired)
4. **Export Supabase snapshot**:

   ```bash
   npm run migration:supabase:export -- --run-id <run-id>
   ```

5. **Import bundle into Convex**:

   ```bash
   npm run migration:supabase:import -- --input scripts/migrations/artifacts/<run-id>.supabase-export.json --run-id <run-id> --source-sha <git-sha>
   ```

   Default behavior is **upsert-only** (no deletions). Use `--prune` only during a full write-freeze migration window when destructive reconciliation is explicitly intended.

6. **Migrate avatars bucket**:

   ```bash
   npm run migration:supabase:avatars -- --execute --run-id <run-id> --source-sha <git-sha>
   ```

7. **Verify counts and per-user derived tables**:

   ```bash
   npm run migration:supabase:verify -- --bundle scripts/migrations/artifacts/<run-id>.supabase-export.json --import-report scripts/migrations/artifacts/<run-id>.convex-import-report.json --run-id <run-id>
   ```

8. **Only after clean verification**: unfreeze writes and continue validation.

Safety constraints:
- no script deletes Supabase data
- import is idempotent via `migration_entity_map` keys (`entityType + supabaseId`)
- verify compares per-entity counts before/after

## Avatar storage migration (PR-H)

Inventory-only dry-run (safe in CI/local, no Convex writes):

```bash
npm run migration:supabase:avatars -- --dry-run --run-id <run-id>
```

End-to-end upload/import execution (requires runtime-only secrets, never commit):

```bash
npm run migration:supabase:avatars -- --execute --run-id <run-id> --source-sha <git-sha>
```

What it does:
- reads Supabase Storage API listing from bucket `avatars` (recursive by user folders)
- derives owning `userId` from object path prefix (`<userId>/...`)
- uploads binaries into Convex storage
- writes `user_files` metadata + `profiles.avatarFileId` pointer through `convex/files.ts`
- writes report: `scripts/migrations/artifacts/<run-id>.avatar-storage-report.json`

Notes:
- requires Convex admin key (`MIGRATION_CONVEX_ADMIN_KEY` via `setAdminAuth`) plus `MIGRATION_ADMIN_SECRET`
- calls internal functions (`internal.migrations.startRun`, `internal.files.importSupabaseAvatar`, …)
- each run stores a hash of a non-derivable `runSecret` (`MIGRATION_RUN_SECRET` or `MIGRATION_ADMIN_SECRET`); inventing a `runId`/`sourceSha` is not enough
- skips malformed object paths and reports warnings
- never deletes Supabase bucket objects

## Create a Convex project (Evan)

Cloud `npx convex dev` / `npx convex login` needs Evan to authenticate in the **shared browser**. Do not paste passwords or tokens in chat.

```bash
npx convex login
npx convex dev
```

The CLI writes `VITE_CONVEX_URL` and `CONVEX_DEPLOYMENT` to `.env.local` (gitignored).

Anonymous/local backends may work without an account; that is optional for Phase A. Checked-in `convex/_generated/` types are enough to typecheck without a live deployment.

## Locked for later Auth PRs (not Phase A)

If Supabase password hashes are not safely portable to Convex: **global password reset for all users**. Do not build a legacy password bridge.

## PR-E auth migration flow (global reset policy)

1. Import legacy users without password hashes into `auth_users` (internal mutation `auth:importUsersWithoutPasswords`, admin secret or admin-role session).
2. Imported users are flagged `mustResetPassword=true`; password login is denied until reset.
3. Queue reset campaign emails with internal mutation `auth:queueGlobalPasswordResetCampaign`.
4. Complete reset via tokenized link to `/auth/reset-password?token=...` then `auth.consumePasswordReset`.

CLI form for internal functions (`convex@1.45.0`):

```bash
npx convex run auth:importUsersWithoutPasswords '{...}'
npx convex run auth:queueGlobalPasswordResetCampaign '{...}'
npx convex run auth:generateAdminPasswordResetLink '{...}'
```

With `CONVEX_DEPLOY_KEY` set for production, `npx convex run` targets production without `--prod` (Convex 1.45).

Admin one-shot reset link command:

```bash
npx convex run auth:generateAdminPasswordResetLink '{
  "email":"user@example.com",
  "redirectTo":"<APP_PUBLIC_URL>",
  "sendEmail": false,
  "adminSecret":"<MIGRATION_ADMIN_SECRET>"
}'
```

This preserves the locked policy: no hash portability shortcuts and no legacy password bridge.

## Out of scope (do not do yet)

- Removing Supabase
- Production Convex deploy
- Merging to `main`
