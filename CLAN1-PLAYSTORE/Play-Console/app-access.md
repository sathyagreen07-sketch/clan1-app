# CLAN 1 — App Access & Reviewer Testing Instructions

> **[REQUIRES CONFIRMATION]** Google Play reviewers require working login credentials if any part of the app is behind authentication (Google Sign-In).

## 1. App Access Declaration
- Select: **"All or some functionality is restricted"** (because Google Sign-In is required in `VITE_APP_MODE=production`).

## 2. Reviewer Login Instructions [REQUIRES CONFIRMATION]
- **Sign-In Method:** Google OAuth (`com.clan1.family://auth-callback`) via Supabase Auth.
- **Test Account Email:** `[REVIEWER_GOOGLE_EMAIL — REQUIRES CONFIRMATION]`
- **Test Account Password / Instructions:** `[Provide a pre-seeded Google test account in Play Console — never commit passwords to git]`
- **Pre-populated Demo Workspace:** Ensure the reviewer's test account already has a completed profile (`@username`, phone) and sample family members/moments so reviewers see the Home Dashboard, 3D Family Tree, DMs, Circles, and Feed immediately.

## 3. Testing Steps for Reviewers
1. Launch **CLAN 1** and tap **Sign in with Google** using the provided test account.
2. Explore **Home** (family summary & feed), **Tree** (3D interactive family tree), **DMs** (E2EE chat, voice/media, long-press message options), **Circles**, and **Feed** (Moments & Reels).
3. Open **Settings** (top-right gear icon) to inspect theme options, Legal modal, and JSON backup export.
