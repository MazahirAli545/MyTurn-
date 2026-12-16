# MyTurn Frontend

React Native 0.86 patient app (TypeScript strict) for the MyTurn Live Queue Companion. Implements all approved patient screens (splash/onboarding/auth, hospital & doctor selection, booking, live queue with realtime updates, notifications, profile, settings, support) against the backend REST + Socket.IO APIs.

## Prerequisites

- Node.js 20 LTS or newer, npm.
- A running MyTurn backend (see [Backend/README.md](../Backend/README.md)).
- **Android:** Android Studio + Android SDK + an emulator or device, JDK 17.
- **iOS (macOS only):** Xcode + CocoaPods.

## Setup

```
cp .env.example .env          # API_BASE_URL, SOCKET_URL, MMKV_SECRET
npm install
```

## Environment

Read through `src/config/env.ts` (staging fallbacks are compiled in if unset):

- `APP_ENV` — `development` | `staging` | `production`.
- `API_BASE_URL` — backend REST base URL including `/v1` (e.g. `http://localhost:3000/v1`).
- `SOCKET_URL` — Socket.IO origin without `/v1` (e.g. `http://localhost:3000`).
- `MMKV_SECRET` — encryption key for the on-device secure store.

This project does not use `react-native-config`; values are resolved from `src/config/env.ts`. To override per build, set them there or wire an env loader.

> **Local endpoints from a device/emulator:** `localhost` refers to the device itself. Use the Android emulator alias `http://10.0.2.2:3000` or your machine's LAN IP for `API_BASE_URL` / `SOCKET_URL`.

## Native projects (required before building)

The native `android/` and `ios/` folders are **not committed** in this foundation. Generate them for the app named in `app.json` using the React Native CLI/template, then:

- **iOS:** `cd ios && pod install` (installs native pods, incl. MMKV and Reanimated).
- **Android:** ensure `local.properties` points at your SDK.

## Run

```
npm run start                 # Metro bundler
npm run android               # build + run on Android
npm run ios                   # build + run on iOS (macOS)
```

## Verification

```
npm run typecheck
npm run lint
```

## Structure

```
src/
  app/            App providers composition
  navigation/     Auth stack, main tabs, app stack (real screens)
  theme/          Design tokens + light/dark ThemeProvider
  store/          Redux Toolkit + Redux Persist (MMKV) slices
  query/          TanStack Query client
  api/            Axios client + interceptors + service methods
  socket/         Socket.IO client + live-queue subscription
  storage/        localStorage (MMKV) + secureStorage (encrypted MMKV)
  config/ i18n/ hooks/ utils/ components/
  features/       auth, clinic, doctor, appointment, queue, notification,
                  profile, settings, support (screens + hooks)
```

## Notes

- Server is the source of truth; the client never computes queue position or ETA.
- Auth/session tokens live only in the encrypted secure store; only preferences are persisted.
- The app cannot be built in a headless environment — it requires the native projects and a full RN toolchain.
