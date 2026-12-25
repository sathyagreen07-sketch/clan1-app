# Clan1 Linux Desktop (`linux/`)

Dedicated Linux packaging and UI workspace for **Clan1 — One World. One Family.**

- **Linux UI Source:** `src/platforms/linux/LinuxAppShell.js`
- **Shared Botanical Views:** `src/platforms/shared/BotanicalViews.js`
- **Desktop Entry:** `linux/clan1.desktop`

## Quick Commands
- Preview Linux layout from root: `npm run dev:linux`
- Build Linux AppImage / `.deb` / `.tar.gz` (on Linux):
  ```bash
  npm run build
  cd linux && npm install && npm run build:linux
  ```
