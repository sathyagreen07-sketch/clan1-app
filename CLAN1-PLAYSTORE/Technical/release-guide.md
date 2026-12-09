# CLAN 1 — Technical Release & Play Store Upload Guide

## 1. Existing APK Status
- Existing release APK inspected: `releases/clan1-v2.3.apk` (`com.clan1.family.prod`, `versionCode 9`, `versionName 2.3`, signed with `clan1-release.keystore`).
- **No APK was modified or rebuilt during asset generation.**

## 2. Google Play Store Upload Instructions
1. **Create App in Google Play Console:**
   - App Name: `CLAN 1`
   - Default Language: English (United States)
   - App or Game: `App`
   - Free or Paid: `Free` *(confirm in Play Console)*
2. **Upload Store Listing & Graphics:**
   - App Icon: `Branding/app-icon-512.png` (512×512 PNG)
   - Feature Graphic: `Branding/feature-graphic-1024x500.png` (1024×500 PNG)
   - Screenshots: `Screenshots/01-home-dashboard.png` through `05-moments-feed.png` (real `1080×2340` captures)
   - Short Description: `Store-Listing/short-description.txt`
   - Full Description: `Store-Listing/full-description.txt`
3. **Complete Policy & App Content Declarations:**
   - Privacy Policy URL & Data Deletion URL (host `Legal/privacy-policy.html` & `Legal/data-deletion-policy.html` on HTTPS)
   - Data Safety (`Play-Console/data-safety.md`)
   - Content Rating, Target Audience, Ads (`Play-Console/content-rating.md`)
   - App Access (`Play-Console/app-access.md`)
4. **App Bundle (`.aab`) Note [REQUIRES CONFIRMATION]:**
   - Google Play requires a signed `.aab` (`./gradlew bundleRelease`) rather than `.apk` for new Play Store releases, and disallows `REQUEST_INSTALL_PACKAGES` for self-updating apps. Keep `clan1-release.keystore` backed up safely so future Play Store updates match your existing signing key.
