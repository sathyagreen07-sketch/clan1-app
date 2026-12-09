# Clan1 — One World. One Family.

A living family network, 2D/3D botanical family tree, timeline, circles messaging, and memories app built with **JavaScript**, **React**, **Vite**, **Tailwind CSS**, **Three.js**, **Supabase**, and **Capacitor** (Android & iOS).

## Tech Stack

- **Frontend:** JavaScript (ES Modules), React 19, Vite 8, Tailwind CSS v4, Lucide Icons, Three.js
- **Backend & Auth:** Supabase (PostgreSQL, Auth with Email & Google OAuth, Storage)
- **Mobile:** Capacitor 9 (Android APK & iOS)
- **Linting:** Oxlint

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Supabase environment variables

Copy `.env.example` to `.env` (or `.env.local`) and fill in your Supabase project credentials from **Supabase Dashboard → Project Settings → API**:

```env
VITE_APP_MODE=production
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> Set `VITE_APP_MODE=demo` to run with local seed data without a Supabase backend.

### 3. Run in development

```bash
npm run dev
```

### 4. Build & Lint

```bash
npm run build
npm run lint
```

## Android APK Build

1. Build the web bundle and sync Capacitor:
   ```bash
   npm run build
   npx cap sync android
   ```
2. Build the signed release APK (requires JDK 21 and Android SDK configured in `android/local.properties`):
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
3. Pre-built Android APKs are published on [GitHub Releases](https://github.com/sathyagreen07-sketch/clan1-app/releases).
