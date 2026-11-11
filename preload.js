const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('api', {
  load: () => ipcRenderer.invoke('load'),
  save: (col, obj) => ipcRenderer.invoke('save', col, obj),
  exportData: () => ipcRenderer.invoke('export'),
  importData: () => ipcRenderer.invoke('import'),
  open: (p) => ipcRenderer.invoke('open', p),
  reveal: (p) => ipcRenderer.invoke('reveal', p),
  listDir: (p) => ipcRenderer.invoke('listDir', p),
  scan: (p) => ipcRenderer.invoke('scan', p),
  statPaths: (list) => ipcRenderer.invoke('statPaths', list),
  pick: (opt) => ipcRenderer.invoke('pick', opt),
  saveFile: (name, data) => ipcRenderer.invoke('saveFile', name, data),
  // Full path of a file dragged in from Explorer.
  pathOf: (file) => { try { return webUtils.getPathForFile(file) || ''; } catch (e) { return ''; } },
  copy: (s) => ipcRenderer.invoke('copy', s),
  openDataDir: () => ipcRenderer.invoke('openDataDir'),
});
