const path = require('path');
const { app, BrowserWindow, shell } = require('electron');

function createDesktopWindow() {
  const win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 980,
    minHeight: 680,
    title: 'Clan1 — One World. One Family.',
    backgroundColor: '#F5F2EA',
    icon: path.join(__dirname, '..', 'CLAN1-PLAYSTORE', 'Branding', 'app-icon-512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devUrl = process.env.CLAN1_DEV_URL;
  if (devUrl) {
    win.loadURL(`${devUrl}?platform=desktop`);
  } else {
    win.loadFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'), {
      search: 'platform=desktop',
    });
  }

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  createDesktopWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createDesktopWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
