# Clan1 Desktop App (`desktop/`)

Dedicated Windows & macOS widescreen desktop shell for **Clan1 — One World. One Family.**

- **Desktop UI Source:** `src/platforms/desktop/DesktopAppShell.js`
- **Shared Botanical Views:** `src/platforms/shared/BotanicalViews.js`
- **Note for Apple macOS / iOS:** Native pure-Swift Apple targets are in `apple/Clan1Swift/` and `ios/App/`.

## Quick Commands (from workspace root)
- Run desktop web preview: `npm run dev:desktop`
- Build web bundle first: `npm run build`
- Package Windows/macOS Electron app (inside `desktop/`):
  ```bash
  npm install
  npm run start
  ```
