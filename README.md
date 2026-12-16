# MyTurn

Premium, international, multi-tenant **Live Queue Companion**. MyTurn solves one problem: patients should not physically wait outside a doctor's room. They check in remotely, watch a live queue, and arrive only when their turn is near.

The repository contains three applications plus the approved design baselines:

- **Backend** — NestJS 11 (Fastify) API + Socket.IO realtime, Prisma/PostgreSQL. Patient APIs and the Phase 12 Admin/RBAC APIs are implemented.
- **Frontend** — React Native patient app (all approved patient screens implemented).
- **AdminPanel** — React + Vite web admin console (Phase 12), integrated with the backend admin APIs.

> Design baselines (Phase 1–9) are the source of truth and live in the repository root as approved documents. Do not modify them.

## Repository layout

```
MyTurn/
  Backend/           NestJS API + Socket.IO gateway (TypeScript strict)
  Frontend/          React Native patient app (TypeScript strict)
  AdminPanel/        React + Vite admin web app (TypeScript strict)
  Configuration/     Developer notes and environment templates
  README.md          This file
  MyTurn-Phase1..9   Approved, read-only baseline documents
```

## Tech stack

**Frontend:** React Native 0.86, TypeScript (strict), React Navigation, Redux Toolkit + Redux Persist, TanStack Query, Axios, Socket.IO client, MMKV (encrypted secure storage), React Native Reanimated.

**Backend:** NestJS 11 (Fastify), TypeScript (strict), Prisma ORM, PostgreSQL, Socket.IO, JWT + refresh tokens, class-validator, Winston.

**AdminPanel:** React 18, TypeScript (strict), Vite, React Router.

## Prerequisites

- **Node.js 20 LTS or newer** and npm.
- **PostgreSQL 14+** reachable locally (native install or Docker).
- **Mobile app only:** the full React Native toolchain — Android Studio + SDK (Android) and Xcode + CocoaPods (iOS). See [Frontend/README.md](Frontend/README.md).

## 1. Database setup

Create a database and user, then point `DATABASE_URL` at it.

With Docker:

```
docker run --name myturn-postgres -e POSTGRES_USER=myturn -e POSTGRES_PASSWORD=myturn \
  -e POSTGRES_DB=myturn -p 5432:5432 -d postgres:16
```

Or with an existing PostgreSQL:

```
createdb myturn
```

Connection string (used by the backend `DATABASE_URL`):

```
postgresql://myturn:myturn@localhost:5432/myturn?schema=public
```

## 2. Backend

```
cd Backend
cp .env.example .env          # set DATABASE_URL and JWT secrets
npm install
npm run prisma:generate       # generate the Prisma client
npm run prisma:deploy         # apply migrations (init + add_admin_role)
npm run seed                  # demo clinic/doctor/patient + admin@myturn.app
npm run start:dev             # http://localhost:3000  (routes under /v1)
```

- Migrations: `npm run prisma:migrate` (dev — creates + applies) or `npm run prisma:deploy` (apply committed migrations only).
- Health: `GET /v1/health/live`, `GET /v1/health/ready`.
- Production: `npm run build && npm run start:prod`.
- Sign-in uses a one-time code; **in development the OTP is printed to the backend logs** and is never returned by the API.

See [Backend/README.md](Backend/README.md).

## 3. Frontend (mobile patient app)

```
cd Frontend
cp .env.example .env          # API_BASE_URL, SOCKET_URL, MMKV_SECRET
npm install
npm run start                 # Metro bundler
npm run android               # or: npm run ios
```

> The native `android/` and `ios/` projects are **not committed** in this foundation, and `.env` is read through `src/config/env.ts` (no `react-native-config`). Generate the native projects for the app named in `app.json`, and for iOS run `cd ios && pod install`, before `npm run android` / `npm run ios`. Full details in [Frontend/README.md](Frontend/README.md).

## 4. Admin Panel (web)

```
cd AdminPanel
cp .env.example .env          # VITE_API_BASE_URL (default http://localhost:3000/v1)
npm install
npm run dev                   # http://localhost:5173
```

Sign in with the seeded admin (`admin@myturn.app`); the dev OTP appears in the backend logs. Build for production with `npm run build` (preview via `npm run preview`). See [AdminPanel/README.md](AdminPanel/README.md).

## Verification

Each package validates independently (install dependencies first):

| Package | Commands |
|---|---|
| Backend | `npm run typecheck` · `npm run lint` · `npm run build` · `npx prisma validate` |
| Frontend | `npm run typecheck` · `npm run lint` |
| AdminPanel | `npm run typecheck` · `npm run build` · `npm run lint` |

## Scope guard

MyTurn is a live queue companion only. No beds, wards, pharmacy, lab, billing, insurance, clinical records, triage, or telehealth. Hospitals are clinic/facility tenants. The Admin Panel manages the queue product (hospitals, departments, doctors, patients, appointments, queues, notifications, users/roles, audit) — not clinical data.

## Notes

- The **server is the source of truth**; queue position and ETA are computed server-side, never stored on the client.
- Auth/session tokens live only in secure storage (mobile: encrypted MMKV; admin: browser storage). Only non-sensitive preferences are persisted.
- The backend is multi-tenant; patient endpoints are tenant-scoped, admin endpoints are RBAC-guarded (`admin` role).
