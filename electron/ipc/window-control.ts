import { BrowserWindow, ipcMain } from 'electron';


ipcMain.handle('window:minimize', e => BrowserWindow.fromWebContents(e.sender)?.minimize());

ipcMain.handle('window:toggle-maximize', e => {
    const window = BrowserWindow.fromWebContents(e.sender);
    if (!window) return;
    return window.isMaximized() ? window.unmaximize() : window.maximize();
})

ipcMain.handle('window:close', e => BrowserWindow.fromWebContents(e.sender)?.close());

ipcMain.handle('window:is-maximized', e => BrowserWindow.fromWebContents(e.sender)?.isMaximized() ?? false);