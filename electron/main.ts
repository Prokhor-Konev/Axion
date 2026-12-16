import './ipc/window-control.js';
import './ipc/app.js';

import { app, BrowserWindow, ipcMain, Menu } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ipcTransportRegister } from './ipc/transport-register.js';
import { JavaProcessManager } from './java-process/java-process.manager.js';
import { Transport } from './transport.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_ID = "ru.axion";
const SPLASH_MIN_DURATION = 3000;

app.setAppUserModelId(APP_ID);
Menu.setApplicationMenu(null);

let mainWindow: BrowserWindow | null = null;
let splashWindow: BrowserWindow | null = null;
let splashStartedAt = 0;

const createSplashWindow = async (): Promise<void> => {
    splashStartedAt = Date.now();
    splashWindow = new BrowserWindow({
        width: 420,
        height: 260,
        title: 'Axion',
        frame: false,
        transparent: false,
        resizable: false,
        movable: false,
        center: true,
        show: false,
        backgroundColor: '#1e1e1e',
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    splashWindow.on('ready-to-show', () => splashWindow?.show());
    splashWindow.webContents.on('did-fail-load', (_, code, description) => console.error('[SPLASH] Ошибка загрузки:', code, description));
    await splashWindow.loadFile(path.join(__dirname, 'splash/splash.html'));
    if (!splashWindow.isDestroyed() && !splashWindow.isVisible()) {
        await new Promise<void>(resolve => splashWindow?.once('ready-to-show', resolve));
        if (!splashWindow.isDestroyed()) splashWindow.show();
    }
    splashWindow.on('close', () => {
        if (!mainWindow?.isVisible() || mainWindow.isDestroyed()) app.quit();
    })
}

const createMainWindow = (): void => {
    mainWindow = new BrowserWindow({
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
        icon: getAppIconPath(),

        show: false,

        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true
        }
    })

    mainWindow.setMenuBarVisibility(false);

    if (!app.isPackaged) mainWindow.webContents.openDevTools();

    mainWindow.webContents.on('did-fail-load', (_, code, description) => console.error('[MAIN] Ошибка загрузки:', code, description));

    mainWindow.on('closed', () => mainWindow = null);

    if (app.isPackaged) return void mainWindow.loadFile(path.join(__dirname, "../.dist/index.html"))
    void mainWindow.loadURL("http://localhost:5173");
}

const getAppIconPath = () => app.isPackaged
    ? path.join(process.resourcesPath, 'icon.ico')
    : path.join(app.getAppPath(), 'resources', 'build', 'icon.ico');


const java = new JavaProcessManager();
const transport = new Transport(java, 5_000);
let isQuitting = false;

ipcMain.on('app:ready', (event) => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (event.sender !== mainWindow.webContents) return;
    const elapsed = Date.now() - splashStartedAt;
    const remaining = Math.max(0, SPLASH_MIN_DURATION - elapsed);
    setTimeout(() => {
        if (!mainWindow || mainWindow.isDestroyed()) return;
        mainWindow.show();
        splashWindow?.close();
        splashWindow = null;
    }, remaining);
});

app.whenReady().then(async () => {
    await createSplashWindow();
    try {
        java.start();
        java.on('state-change', state => console.log(`\x1b[34m[AXION JAVA]\x1b[0m Состояние: ${state}`));
        java.on('exit', () => console.log(`\x1b[34m[AXION JAVA]\x1b[0m Завершение процесса...`));
        ipcTransportRegister(transport);
    } catch (e) {
        console.error('[AXION JAVA] Ошибка запуска: ', e);
    }
    createMainWindow();
});

app.on('activate', async () => {
    if (mainWindow) return;
    await createSplashWindow();
    createMainWindow();
})

app.on('before-quit', () => {
    if (isQuitting) return;

    isQuitting = true;
    java.stop();
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
})