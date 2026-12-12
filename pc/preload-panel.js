'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  getState: () => ipcRenderer.invoke('p:state'),
  saveConfig: (c) => ipcRenderer.invoke('p:save', c),
  openGame: (i) => ipcRenderer.invoke('p:open', i),
  closeGame: (i) => ipcRenderer.invoke('p:close', i),
  setLayout: (d) => ipcRenderer.invoke('p:layout', d),
  setGrid: (d) => ipcRenderer.invoke('p:grid', d),
  toggleHide: () => ipcRenderer.invoke('p:hide'),
  reloadGame: (i) => ipcRenderer.invoke('p:reload', i),
  onLog: (cb) => ipcRenderer.on('p:log', (_e, d) => cb(d)),
  onNotice: (cb) => ipcRenderer.on('p:notice', (_e, d) => cb(d)),
  clearNotices: () => ipcRenderer.invoke('p:noticeClear'),
  discordTest: (u) => ipcRenderer.invoke('p:discordTest', u),
  onTele: (cb) => ipcRenderer.on('p:tele', (_e, d) => cb(d)),
  updState: () => ipcRenderer.invoke('p:updState'),
  updCheck: () => ipcRenderer.invoke('p:updCheck'),
  updApply: () => ipcRenderer.invoke('p:updApply'),
  onUpd: (cb) => ipcRenderer.on('p:upd', (_e, d) => cb(d)),
  onPerf: (cb) => ipcRenderer.on('p:perf', (_e, d) => cb(d)),
  tool: (t, k, a) => ipcRenderer.invoke('p:tool', t, k, a),
  fixFlag: (i, k) => ipcRenderer.invoke('p:fix', i, k),
  setTab: (t) => ipcRenderer.invoke('p:tab', t),
  onThumb: (cb) => ipcRenderer.on('p:thumb', (_e, d) => cb(d)),
  probe: (i) => ipcRenderer.invoke('p:probe', i),
  probeDir: () => ipcRenderer.invoke('p:probeDir'),
  onState: (cb) => ipcRenderer.on('p:statechg', (_e, d) => cb(d))
});
