# CLAN 1 — Google Play Console Data Safety Draft

> **[REQUIRES CONFIRMATION]** Review every answer in Google Play Console before submitting. Do not claim any practice you have not verified.

## 1. Overview Questions
- **Does your app collect or share any of the required user data types?** `Yes` (Collects user-provided account/profile/family content via Google Auth & Supabase).
- **Is all of the user data collected by your app encrypted in transit?** `Yes` (HTTPS/TLS via Supabase & GitHub CDN; DMs/Circles also use client-side AES-256-GCM encryption).
- **Do you provide a way for users to request that their data is deleted?** `Yes` — provide the hosted URL of `data-deletion-policy.html` *(requires hosting before submission)*.

## 2. Data Types Collected (Based on Actual APK v2.3)
| Category | Data Type | Collected | Shared | Purpose | Ephemeral / Optional |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Personal Info | Name | Yes | With family workspace members | App functionality, Account management | Required |
| Personal Info | Email address | Yes | No (private to auth/workspace) | Account management (Google Sign-In) | Required |
| Personal Info | Phone number | Yes | With family workspace members | App functionality (optional/user-entered) | Optional / Required on onboarding |
| Personal Info | Other info (city, country, birth year, bio, occupation) | Yes | With family workspace members | App functionality | Optional |
| Photos & Videos | Photos & Videos | Yes | With family workspace members | App functionality (Moments, Status, DM media) | Optional |
| Audio | Voice recordings | Yes | With DM recipient | App functionality (DM voice messages) | Optional |
| Messages | Other in-app messages | Yes | With DM / Circle recipients | App functionality (E2EE DMs & Circles) | Optional |
| Location | Approximate / Precise GPS | **No** | **No** | Not collected (`ACCESS_FINE_LOCATION` / `COARSE` not requested) | N/A |
| App Activity / Ads | Ad ID / Behavioral Ads | **No** | **No** | No ads SDKs present | N/A |
