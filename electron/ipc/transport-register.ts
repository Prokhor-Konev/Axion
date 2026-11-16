import { ipcMain } from 'electron';

import { Transport } from '../transport.js';


export const ipcTransportRegister = (transport: Transport) => {
    ipcMain.handle('axion:java:execute', async (
        _, path: string,
        params?: Record<string, unknown>
    ) => transport.execute(path, params))
}