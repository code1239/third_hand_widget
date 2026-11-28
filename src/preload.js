'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('widget', {
  openMenu: () => ipcRenderer.send('context-menu'),
  onSize: (cb) => ipcRenderer.on('size', (_event, size) => cb(size)),
});
