import './ipc/window-control.js';
import './ipc/app.js';

import { app, BrowserWindow, Menu } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ipcTransportRegister } from './ipc/transport-register.js';
import { JavaProcessManager } from './java-process/java-process.manager.js';
import { Transport } from './transport.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_ID = "ru.axion";

app.setAppUserModelId(APP_ID);

Menu.setApplicationMenu(null);

const createWindow = (): void => {
    const window = new BrowserWindow({
        width: 1600,
        height: 900,
        minWidth: 1400,
        minHeight: 788,

        title: 'Axion',
        frame: false,

        resizable: true,
        maximizable: true,
        minimizable: true,

        autoHideMenuBar: true,
        backgroundColor: 'var(--bg)',
        icon: getAppIconPath(),

        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true
        }
    })

    window.setMenuBarVisibility(false);

    if (!app.isPackaged) window.webContents.openDevTools();

    if (app.isPackaged) return void window.loadFile(path.join(__dirname, "../.dist/index.html"))
    void window.loadURL("http://localhost:5173");
}

const getAppIconPath = () => app.isPackaged
    ? path.join(process.resourcesPath, 'icon.ico')
    : path.join(app.getAppPath(), 'resources', 'build', 'icon.ico');


const java = new JavaProcessManager();
const transport = new Transport(java, 5_000);
let isQuitting = false;

app.whenReady().then(() => {
    try {
        java.start();
        java.on('state-change', state => console.log(`\x1b[34m[AXION JAVA]\x1b[0m Состояние: ${state}`));
        java.on('exit', () => console.log(`\x1b[34m[AXION JAVA]\x1b[0m Завершение процесса...`));
   
        ipcTransportRegister(transport);
    } finally {
        createWindow();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
})

app.on('before-quit', () => {
    if (isQuitting) return;

    isQuitting = true;
    java.stop();
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
})