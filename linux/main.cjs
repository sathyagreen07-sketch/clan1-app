const path = require('path');
const { app, BrowserWindow, shell } = require('electron');

function createLinuxWindow() {
  const win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 960,
    minHeight: 680,
    title: 'Clan1 — Linux Desktop',
    backgroundColor: '#F2EFE7',
    icon: path.join(__dirname, '..', 'CLAN1-PLAYSTORE', 'Branding', 'app-icon-512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devUrl = process.env.CLAN1_DEV_URL;
  if (devUrl) {
    win.loadURL(`${devUrl}?platform=linux`);
  } else {
    win.loadFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'), {
      search: 'platform=linux',
    });
  }

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  createLinuxWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createLinuxWindow();
  });
});

app.on('window-all-closed', () => {
  app.quit();
});
