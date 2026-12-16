# MyTurn Backend

NestJS 11 (Fastify) API + Socket.IO gateway (TypeScript strict) for the MyTurn Live Queue Companion. Implements the patient APIs, realtime queue events, and the Phase 12 Admin/RBAC APIs over Prisma/PostgreSQL.

## Prerequisites

- Node.js 20 LTS or newer, npm.
- A reachable Supabase Postgres database. Use the exact `DATABASE_URL` from the Supabase dashboard.

## Setup

```
cp .env.example .env          # set DATABASE_URL, Supabase auth vars, and JWT secrets
npm install
npm run prisma:generate       # generate the Prisma client
npm run prisma:deploy         # apply committed migrations
npm run seed                  # seed demo data + admin account
npm run start:dev             # watch mode, http://localhost:3000
```

Routes are served under the `API_PREFIX` (default `v1`), e.g. `GET /v1/health/ready`.

## Environment

Copy `.env.example` to `.env`. Variables: `NODE_ENV`, `PORT`, `API_PREFIX`, `DATABASE_URL` (required), `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWKS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL`, `CORS_ORIGIN`, `LOG_LEVEL`.

## Database, migrations, seed

```
npm run prisma:generate       # regenerate the client after schema changes
npm run prisma:migrate        # dev: create + apply a migration from schema changes
npm run prisma:deploy         # prod/CI: apply committed migrations only
npm run seed                  # idempotent demo seed (safe to re-run)
```

Committed migrations:

- `..._init` — base schema (enums, 13 tables).
- `..._add_admin_role` — `ALTER TYPE "Role" ADD VALUE 'admin'` (Phase 12).

The seed creates a demo clinic, department, active doctor, a demo patient (`+971500000002`), and an **admin** account (`admin@myturn.app`).

## Authentication

Passwordless one-time code (OTP) via `POST /v1/auth/otp/request` then `/v1/auth/otp/verify`, returning access + refresh JWTs. **In development the OTP is written to the server logs and never returned by the API.** The Admin Panel signs in as the seeded admin (role `admin`); admin endpoints under `/v1/admin/*` are RBAC-guarded.

Supabase note: Prisma still uses PostgreSQL, so Supabase is the database host here, not a replacement for `DATABASE_URL`. The Supabase keys above are available for auth/JWKS integration, but they do not replace the database connection string that the backend needs at startup.

## Run

```
npm run start:dev             # watch
npm run build && npm run start:prod   # production (node dist/main.js)
```

Health: `GET /v1/health/live`, `GET /v1/health/ready`.

## Verification

```
npm run typecheck
npm run lint
npm run build
npx prisma validate
```

## Structure

```
src/
  main.ts              Bootstrap (Fastify adapter, prefix, validation, filter, CORS)
  app.module.ts        Root module
  config/ logger/      Env configuration + Winston
  prisma/              PrismaService + global module
  common/              filters, interceptors, guards (JWT + roles), pipes, decorators
  audit/               AuditService (append-only audit hooks)
  health/              Liveness + readiness
  realtime/            Socket.IO gateway + emitter
  modules/
    auth/ users/ patient/ hospital/ department/ doctor/
    appointment/ queue/ notification/ device/ settings/ support/
    admin/             Phase 12: RBAC-guarded management, analytics, governance
prisma/
  schema.prisma        13 models, native enums
  migrations/          init + add_admin_role
  seed.js              Demo + admin seed
```

## Notes

- The server is the source of truth; queue position and ETA are computed, never stored on the client.
- Patient endpoints are tenant-scoped; admin endpoints require the `admin` role.
