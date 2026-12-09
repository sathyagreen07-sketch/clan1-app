# CLAN 1 — Android Permissions Report

Extracted directly via `aapt2 dump permissions releases/clan1-v2.3.apk`:

| Permission | Protection / Play Policy Impact | Actual In-App Usage |
| :--- | :--- | :--- |
| `android.permission.INTERNET` | Normal (auto-granted) | Google OAuth sign-in, Supabase database/storage sync, Realtime chats, release checks |
| `android.permission.POST_NOTIFICATIONS` | Runtime (Android 13+) | Local notifications for incoming Direct Messages while signed in |
| `android.permission.CAMERA` | Runtime (Sensitive) | Capturing photos/videos in DMs, Moments, and Statuses |
| `android.permission.RECORD_AUDIO` | Runtime (Sensitive) | Recording voice messages in Direct Messages |
| `android.permission.MODIFY_AUDIO_SETTINGS` | Normal | Audio routing/playback during voice message recording & media playback |
| `android.permission.REQUEST_INSTALL_PACKAGES` | **Restricted on Google Play** | Sideloaded APK in-app self-updater (`ApkUpdater` plugin). **Must be reviewed/removed for Play Store AAB submission.** |
| `com.clan1.family.prod.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | Signature (AndroidX internal) | Auto-added by AndroidX for internal non-exported broadcast receivers |

### Permissions Explicitly NOT Requested
- `ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` / `ACCESS_BACKGROUND_LOCATION` — Not requested.
- `READ_CONTACTS` / `READ_CALL_LOG` / `SEND_SMS` — Not requested.
