const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  load: () => ipcRenderer.invoke('load'),
  save: (col, obj) => ipcRenderer.invoke('save', col, obj),
  exportData: () => ipcRenderer.invoke('export'),
  importData: () => ipcRenderer.invoke('import'),
  open: (p) => ipcRenderer.invoke('open', p),
  listDir: (p) => ipcRenderer.invoke('listDir', p),
  copy: (s) => ipcRenderer.invoke('copy', s),
  openDataDir: () => ipcRenderer.invoke('openDataDir'),
});
