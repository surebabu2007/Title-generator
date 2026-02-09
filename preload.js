const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  saveFile: (data) => ipcRenderer.invoke('save-file', data),
  copyToClipboard: (data) => ipcRenderer.invoke('copy-to-clipboard', data),
  getFonts: () => ipcRenderer.invoke('get-fonts'),
  onShortcut: (callback) => {
    ipcRenderer.on('shortcut', (event, action) => callback(action));
  },
});
