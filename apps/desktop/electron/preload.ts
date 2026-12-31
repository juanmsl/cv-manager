// Puente seguro entre la interfaz (React) y el proceso principal.
import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import type { CvApi } from '../shared/api';

function subscribe<T>(channel: string, cb: (payload: T) => void) {
  const listener = (_e: IpcRendererEvent, payload: T) => cb(payload);
  ipcRenderer.on(channel, listener);
  return () => {
    ipcRenderer.removeListener(channel, listener);
  };
}

const api: CvApi = {
  closeWindow: () => ipcRenderer.send('win:close'),
  exportPdf: (opts) => ipcRenderer.invoke('pdf:export', opts),
  reveal: (filePath) => ipcRenderer.invoke('pdf:reveal', filePath),
  saveFile: (opts) => ipcRenderer.invoke('file:save', opts),
  openFile: () => ipcRenderer.invoke('file:open-dialog'),
  takePendingFile: () => ipcRenderer.invoke('file:take-pending'),
  onOpenFile: (cb) => subscribe('file:open', cb),
  confirmUnsaved: (name) => ipcRenderer.invoke('file:confirm-unsaved', name),
  setWindowState: (s) => ipcRenderer.send('win:state', s),
  setLanguage: (lang) => ipcRenderer.send('app:set-lang', lang),
  onMenu: (cb) => subscribe('menu', cb),
  updates: {
    getState: () => ipcRenderer.invoke('update:state'),
    check: () => ipcRenderer.invoke('update:check'),
    download: () => ipcRenderer.invoke('update:download'),
    install: () => ipcRenderer.invoke('update:install'),
    later: () => ipcRenderer.invoke('update:later'),
    setAuto: (auto) => ipcRenderer.invoke('update:auto', auto),
    onState: (cb) => subscribe('update:state', cb),
  },
};

contextBridge.exposeInMainWorld('cvApi', api);
