const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('clan1Desktop', {
  shell: 'linux',
  platform: 'linux',
});
