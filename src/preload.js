'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('possession', {
  onState: (cb) => ipcRenderer.on('state', (_e, s) => cb(s)),
  getState: () => ipcRenderer.invoke('state:get'),
  summon: (contract) => ipcRenderer.invoke('contract:summon', contract),
  disarm: () => ipcRenderer.invoke('contract:disarm'),
  finish: () => ipcRenderer.invoke('contract:finish'),
  feed: (n) => ipcRenderer.invoke('debug:feed', n),
  setSpeed: (n) => ipcRenderer.invoke('debug:speed', n),
  pickTasksFile: () => ipcRenderer.invoke('tasks:pick'),
  beginExorcism: () => ipcRenderer.invoke('exorcism:begin'),
  exorcise: (reason) => ipcRenderer.invoke('exorcism:complete', reason),
});
