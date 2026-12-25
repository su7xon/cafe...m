# Firebase (cafe-c4627) — no Docker

Docker has been removed from this repo entirely (compose files, Dockerfiles,
`install.sh`, CasaOS app, updater sidecar, `.deb` packaging that installed
Docker, and the Docker image publish workflows). Firebase project
**`cafe-c4627`** is now the cloud identity for the web app.

## What Firebase does today

- **Analytics** — `apps/web/lib/firebase.ts` (`initAnalytics`,
  `logAnalyticsEvent`) wired up in `apps/web/components/providers/firebase-analytics.tsx`
  and mounted from `app-providers.tsx`. Initialised once, client-side only,
  and silently no-ops where unsupported (SSR, blocked cookies, in-app
  webviews without storage). Config comes from `NEXT_PUBLIC_FIREBASE_*` env
  vars (see `apps/web/.env.example`) with the `cafe-c4627` values as defaults.
  The web `apiKey` is not a secret — restrict it by HTTP referrer in Google
  Cloud Console if you want defence in depth.
- **Project pin** — `.firebaserc` points the Firebase CLI at `cafe-c4627`.
  Run `firebase login` once, then `firebase use` picks it up automatically.

## What Firebase does NOT replace (yet)

The NestJS backend (`apps/backend`, Prisma + PostgreSQL) is **not** on
Firestore. That is a deliberate line, not an oversight:

- The Prisma schema is ~3,700 lines with relational integrity, transactions,
  and SQL reporting (weighted-average costing, tax breakups, ledger queries)
  that Firestore's document model cannot express 1:1. A rewrite means
  re-validating every money path — weeks of work and real regression risk.
- PostgreSQL still fits Firebase: **Firebase SQL Connect** runs on Cloud SQL for
  PostgreSQL in the same project, and Prisma can use that database through
  `DATABASE_URL`. It needs the Blaze (pay-as-you-go) plan. Locally, `pnpm local`
  runs PostgreSQL as a normal process.

### Running without Docker

```bash
pnpm install
pnpm --filter @nodedr-restaurant/types build
pnpm local   # PostgreSQL + backend :4001 + web :1995
```

### Deploying the web app to Firebase later

`apps/web` is a server-rendered Next.js app, so plain Firebase Hosting
(static) will not run it. The supported route is **Firebase App Hosting**
(Cloud Run under the hood) once the backend also has a cloud home
(Cloud Run / Cloud Functions for the Nest API + hosted Postgres), at which
point add an `apphosting.yaml` and `firebase deploy --only apphosting`.
Until then, Analytics + project identity are in place and nothing about the
local/QA flow changes.

## Removed with Docker

`docker-compose.yml`, `.dockerignore`, `install.sh`, `casaos/`, `updater/`,
`packaging/`, `apps/*/Dockerfile`, `mobile/demo/` Docker scripts,
`website-kit/templates/*/Dockerfile` + compose files,
`scripts/quickstart.*`, `scripts/test-install.py`, and the workflows
`docker-publish.yml`, `deb.yml`, `deb-live-check.yml`, `install-smoke.yml`.
Historical mentions of Docker in `docs/CHANGELOG-*.md` are release history
and were left as-is.
