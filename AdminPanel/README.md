# MyTurn Admin Panel

React 18 + TypeScript + Vite web console for MyTurn platform administration (Phase 12). Integrated with the backend admin APIs — no mock flows.

## Prerequisites

- Node.js 20 LTS or newer, npm.
- A running MyTurn backend with a seeded admin account (see [Backend/README.md](../Backend/README.md)).

## Setup

```
cp .env.example .env          # VITE_API_BASE_URL (default http://localhost:3000/v1)
npm install
npm run dev                   # http://localhost:5173
```

## Environment

Vite exposes only `VITE_`-prefixed variables:

- `VITE_API_BASE_URL` — backend REST base URL including `/v1` (default `http://localhost:3000/v1`).

## Sign in

Use an admin account (seeded: `admin@myturn.app`). Enter the email, request the code, and enter it. **In development the one-time code is printed to the backend logs.** Only users with the `admin` role can access the admin APIs.

## Run and build

```
npm run dev                   # dev server (HMR)
npm run build                 # production build -> dist/
npm run preview               # serve the production build locally
```

## Verification

```
npm run typecheck
npm run build
npm run lint
```

## Features

Authentication · Dashboard · Reports & Analytics · Hospital / Department / Doctor / Patient / Appointment management · Queue Monitoring + Live Queue Control (call-next, session control, per-entry status) · Notification management · User Roles · Permissions · Audit Logs · Profile · Settings · Support · System Configuration.

## Structure

```
src/
  api.ts          Fetch client (token + refresh) and typed API methods
  auth.tsx        Auth context (OTP sign-in, session restore)
  hooks.ts        useQuery data hook
  ui.tsx          Shared UI (Card, DataTable, Badge, Field, StateWrap, ...)
  Layout.tsx      Sidebar navigation + dark-mode toggle
  App.tsx         Router + protected routes
  pages/          auth, dashboard, catalog, records, queues, governance, account
  index.css       Healthcare theme (light/dark, responsive)
```

## Notes

- Desktop-first and responsive (tablet compatible); dark-mode ready via the theme toggle and `prefers-color-scheme`.
- Auth tokens are stored in the browser; the client attaches the bearer token and refreshes once on 401.
