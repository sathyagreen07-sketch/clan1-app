# Clan1 Backend — Vercel In-App Update Server (`backend/`)

Zero-dependency Node.js + Vercel Serverless backend powering in-app update checks and binary downloads for **Android (Kotlin)**, **Windows (Go `.exe`)**, **Linux**, and **Apple (Swift iOS/macOS)**.

## Endpoints
- `GET /api/health` — Server status and available endpoints
- `GET /api/update?platform=android&versionCode=20&version=2.14` — Checks if a newer build exists for `android`, `windows` (`.exe`), `linux`, `ios`, or `macos`
- `GET /api/releases` — Returns full cross-platform manifest
- `POST /api/releases` — Authenticated update publishing (`Authorization: Bearer <UPDATE_ADMIN_KEY>`)
- `GET /api/download?platform=windows` — Redirects to the latest binary URL (`?format=json` for metadata)

## Deploy to Vercel
```bash
cd backend
npx vercel --prod
```
Once Vercel outputs your live URL (for example `https://clan1-backend.vercel.app`), set it in:
- **Frontend**: `VITE_UPDATE_SERVER_URL=https://clan1-backend.vercel.app` (or paste in **Settings & Studio → App Version & Updates**)
- **Android Kotlin**: **Settings → Update Server URL** (stored in `SharedPreferences`)
- **Windows Go EXE**: **Settings → Vercel Update Server URL** (stored in `%APPDATA%\Clan1\config.json` or `CLAN1_UPDATE_SERVER_URL` env var)

## Run Locally
```bash
cd backend
npm start
```
Server runs on `http://localhost:8787`.
