# CLAN 1 — Google Play Publishing Checklist & Guidance

## 1. Critical Play Store Policy Checks [REQUIRES CONFIRMATION]
- **`REQUEST_INSTALL_PACKAGES` Permission Warning:** The inspected APK (`com.clan1.family.prod` v2.3) declares `android.permission.REQUEST_INSTALL_PACKAGES` for its sideloaded GitHub self-updater. **Google Play strictly restricts `REQUEST_INSTALL_PACKAGES`** and usually rejects apps that self-update outside Play Store. Before uploading to Play Store, decide whether to remove `REQUEST_INSTALL_PACKAGES` in a Play-specific AAB build or submit a Play Console declaration.
- **APK vs. AAB Requirement:** Google Play requires **Android App Bundle (`.aab`)** for all new apps (APKs are only for sideloading/testing). You currently have a release `.apk`; you will need to export a signed `.aab` (`bundleRelease`) when ready to upload to Play Console. *(Per your instruction, no new APK/build was generated here.)*
- **Feature Alignment:** Ensure your selected Play Store category and description match the actual app (private family social network + 3D family tree), not parental-control tools not present in the APK.

## 2. Privacy Policy Hosting Instructions
1. Host `Legal/privacy-policy.html` and `Legal/data-deletion-policy.html` on a public HTTPS URL (e.g., GitHub Pages, Vercel, or your custom domain).
2. Replace all `[REQUIRES CONFIRMATION]` placeholders (`[SUPPORT_EMAIL]`, `[DEVELOPER_NAME]`, `[JURISDICTION]`).
3. Paste the public Privacy Policy URL into **Play Console → App content → Privacy policy** and **Store listing**.

## 3. Pre-Release Checklist
- [ ] Host Privacy Policy & Data Deletion Policy on public HTTPS URLs.
- [ ] Replace `[REQUIRES CONFIRMATION]` placeholders in `Legal/` and `Play-Console/app-access.md`.
- [ ] Confirm `REQUEST_INSTALL_PACKAGES` handling for Play Store policy compliance.
- [ ] Upload `Branding/app-icon-512.png` (512×512) and `Branding/feature-graphic-1024x500.png` (1024×500).
- [ ] Upload verified `Screenshots/` (at least 2 phone screenshots; 5 real `1080×2340` screenshots provided).
- [ ] Complete Data Safety, Content Rating, Target Audience, Ads (`No`), and App Access forms.
- [ ] Run Internal Testing track first before rolling out to Production.
