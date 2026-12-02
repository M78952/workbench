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
  // Price comparison: platform search pages and the model API.
  shopSearch: (pf, q, opt) => ipcRenderer.invoke('shopSearch', pf, q, opt),
  shopShow: (pf, q) => ipcRenderer.invoke('shopShow', pf, q),
  shopLogin: (pf) => ipcRenderer.invoke('shopLogin', pf),
  aiGet: () => ipcRenderer.invoke('aiGet'),
  aiSet: (o) => ipcRenderer.invoke('aiSet', o),
  aiTest: () => ipcRenderer.invoke('aiTest'),
  aiExtract: (o) => ipcRenderer.invoke('aiExtract', o),
  aiPick: (o) => ipcRenderer.invoke('aiPick', o),
  copy: (s) => ipcRenderer.invoke('copy', s),
  openDataDir: () => ipcRenderer.invoke('openDataDir'),
});
