# Environment Templates

Canonical environment variables for each app. Copy the block into the matching
`.env` (all git-ignored) and fill real values. Do not commit secrets. Each app
also ships its own `.env.example`.

## Frontend (`Frontend/.env`)
```
APP_ENV=development
API_BASE_URL=http://localhost:3000/v1
SOCKET_URL=http://localhost:3000
MMKV_SECRET=replace-with-a-strong-key
```
Resolved via `Frontend/src/config/env.ts` (staging fallbacks if unset). From an
Android emulator use `http://10.0.2.2:3000` instead of `localhost`.

## Backend (`Backend/.env`)
```
NODE_ENV=development
PORT=3000
API_PREFIX=v1
DATABASE_URL=postgresql://myturn:myturn@localhost:5432/myturn?schema=public
JWT_ACCESS_SECRET=replace-me
JWT_REFRESH_SECRET=replace-me
JWT_ACCESS_TTL=900
JWT_REFRESH_TTL=2592000
CORS_ORIGIN=*
LOG_LEVEL=info
```

## Admin Panel (`AdminPanel/.env`)
```
VITE_API_BASE_URL=http://localhost:3000/v1
```
Vite exposes only `VITE_`-prefixed variables. Sign in with the seeded admin
(`admin@myturn.app`); the development OTP is printed to the backend logs.
