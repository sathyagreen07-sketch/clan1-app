# CLAN 1 — Minutes of Meeting (MoM)

- **Project:** CLAN 1 (`com.clan1.family.prod`)
- **Date:** December 9–10, 2026
- **Current Release:** `v2.13` (`versionCode 19`)
- **Repository:** `sathyagreen07-sketch/clan1-app`

---

## 1. Key Decisions & Features Implemented
1. **Direct Messages & Social Profiles**
   - Added **long-press** (`450 ms`) on DM message bubbles to open WhatsApp-style options (`Delete for everyone`, `Delete for me`, `Reply`, `React`, `Cancel`).
   - Made `@username` and author names clickable across **Home**, **Feed**, **DMs**, **Circles**, and **Network** to open the full **Social Profile** modal (`PersonProfileModal` with cover banner, bio, workplace, education, social links, hobbies, languages, and **Message** / **View 3D Tree** buttons).
2. **Network, Feed & Notifications**
   - Redesigned the **Network / Discover** page with **Suggested For You** cards (ranked by city, tags, country) and a **Check New** connections refresh button; removed the Lineage Path Finder and Connected Network footprint cards.
   - Restricted **Home** and **Feed** posts to **mutually connected** users (`status === 'accepted'`) plus the user's own posts on Feed.
   - Added a **Bell Notification Center** in the top bar for incoming connection requests, accepted connection alerts, and message notifications.
3. **Navigation, Auth & Tree UI**
   - Updated the first-time login screen to display the centered `Clan1` logo with **Sign In with Google** and **Sign Up (New Account)** buttons.
   - Added a **down-arrow (`ChevronDown`) account switcher** in the sidebar to switch between unique saved accounts or add another Google account.
   - Added **Pull-to-Refresh** on scroll-down at the top of pages, and kept the bottom frosted-glass navigation bar at **5 buttons** (`Home`, `Tree`, `Feed`, `DMs`, `Circles`).
   - Redesigned the **2D / 3D Tree** top toolbar into a two-row dock (`2D | 3D | Oak` + `Trees`, `Fullscreen`, `Guide`, `Add`, and `Tree Canvas | Roots | Fruits`) so controls do not clip on mobile.
   - Fixed the **Update Modal** so it hides `Update Now (Keep All Data)` when the user is already on the latest version.
4. **Google Play Store & Cross-Platform Deliverables**
   - Generated `CLAN1-PLAYSTORE/` and `CLAN1-PLAYSTORE-ASSETS.zip` using the existing app icon/logo, 5 real `1080×2340` screenshots, Store Listing text, Legal HTML policies, Play Console guides, and `aapt2`/`apksigner` technical reports.
   - Fixed Android APK compatibility (`minSdkVersion 24`, `targetSdkVersion 35`, optional camera/mic `uses-feature`).
   - Downloaded the latest signed/unsigned iOS build (`Clan1-iOS.ipa`, `18,045,604` bytes) from GitHub Actions (`48484017737`).

---

## 2. Action Items & Pending Confirmations
| Item | Owner | Status |
| :--- | :--- | :--- |
| Upload `clan1-v2.13.apk` + `public/version.json` to public `sathyagreen07-sketch/clan1-releases` (`v2.13.0`) | User | Pending (required for in-app update pop-ups on other phones) |
| Tap **Allow** on USB debugging prompt if installing `v2.13` via ADB | User | Pending |
| Sign `Clan1-iOS.ipa` with Apple ID / Developer cert (AltStore, Sideloadly, or Xcode) for iOS install | User | Pending |
| Fill `[REQUIRES CONFIRMATION]` placeholders in `CLAN1-PLAYSTORE/Legal/` & `Play-Console/` before Play Store submission | User | Pending |
