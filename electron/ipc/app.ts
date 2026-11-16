import { app, ipcMain } from 'electron';


ipcMain.handle('app:version', async () => app.getVersion())

ipcMain.handle('is-packaged', () => app.isPackaged);