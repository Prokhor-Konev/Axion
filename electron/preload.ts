import { contextBridge, ipcRenderer } from 'electron';


contextBridge.exposeInMainWorld('app', {
    getAppVersion: () => ipcRenderer.invoke('app:version'),
    getJavaVersion: () => ipcRenderer.invoke('java:version'),
    pingJava: () => ipcRenderer.invoke('java:ping'),
    isPackaged: () => ipcRenderer.invoke('is-packaged'),
    window: {
        toggleMaximize: () => ipcRenderer.invoke('window:toggle-maximize'),
        minimize: () => ipcRenderer.invoke('window:minimize'),
        close: () => ipcRenderer.invoke('window:close'),
        isMaximized: () => ipcRenderer.invoke('window:is-maximized')
    }
})