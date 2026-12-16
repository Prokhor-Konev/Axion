import { contextBridge, ipcRenderer } from 'electron';


contextBridge.exposeInMainWorld('app', {
    getAppVersion: () => ipcRenderer.invoke('app:version'),
    isPackaged: () => ipcRenderer.invoke('is-packaged'),
    ready: () => ipcRenderer.send('app:ready'),
    window: {
        toggleMaximize: () => ipcRenderer.invoke('window:toggle-maximize'),
        minimize: () => ipcRenderer.invoke('window:minimize'),
        close: () => ipcRenderer.invoke('window:close'),
        isMaximized: () => ipcRenderer.invoke('window:is-maximized')
    },
    api: {
        execute: (
            path: string,
            params?: Record<string, unknown>
        ) => ipcRenderer.invoke('axion:java:execute', path, params)
    }
})