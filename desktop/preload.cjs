const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('clan1Desktop', {
  shell: 'desktop',
  platform: process.platform,
});
