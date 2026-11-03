import { app, BrowserWindow, ipcMain, Menu } from 'electron';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_ID = "ru.axion";

Menu.setApplicationMenu(null);

app.setAppUserModelId(APP_ID);

const createWindow = (): void => {
    const window = new BrowserWindow({
        width: 1600,
        height: 900,
        minWidth: 960,
        minHeight: 540,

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

    window.webContents.on('preload-error', (_event, preloadPath, error) => {
        console.error('Ошибка загрузки preload:', preloadPath, error);
    });
    if (!app.isPackaged) window.webContents.openDevTools();

    if (app.isPackaged) return void window.loadFile(path.join(__dirname, "../.dist/index.html"))
    void window.loadURL("http://localhost:5173");
}

const getAppIconPath = () => app.isPackaged
    ? path.join(process.resourcesPath, 'icon.ico')
    : path.join(app.getAppPath(), 'build', 'icon.ico');

const getJavaPath = (): string => path.join(
    app.isPackaged ? process.resourcesPath : app.getAppPath(),
    'runtime', 'bin', 'java.exe'
);

const getJavaCorePath = (): string => app.isPackaged
    ? path.join(process.resourcesPath, 'java', 'axion-java.jar')
    : path.join(app.getAppPath(), 'java-src', 'target', 'axion-java.jar');

ipcMain.handle('app:version', async () => app.getVersion())

ipcMain.handle('java:version', async () => {
    const javaPath = getJavaPath();

    return new Promise<string>((res, rej) => {
        const child = spawn(javaPath, ["-version"], {
            windowsHide: true
        })

        let output = '';

        child.stdout.on('data', (chunk: Buffer) => output += chunk.toString());
        child.stderr.on('data', (chunk: Buffer) => output += chunk.toString());

        child.on('error', rej);

        child.on('close', code => {
            if (code === 0) res(output.trim())
            rej(new Error(
                `Java завершилась с кодом ${code}: ${output}`
            ))
        })
    })
})

ipcMain.handle('java:ping', async () => {
    const javaPath = getJavaPath();
    const javaCorePath = getJavaCorePath();

    return new Promise<string>((resolve, reject) => {
        const child = spawn(javaPath, ["-jar", javaCorePath, '--ping'], {
            windowsHide: true
        })

        let stdout = '';
        let stderr = '';

        child.stdout.on('data', (chunk: Buffer) => stdout += chunk.toString());
        child.stderr.on('data', (chunk: Buffer) => stderr += chunk.toString());

        child.on('error', reject);

        child.on('close', code => {
            if (code !== 0) return reject(new Error(
                `Java завершилась с кодом ${code}: ${stderr}`
            ))

            try {
                resolve(JSON.parse(stdout.trim()));
            } catch {
                reject(
                    new Error(
                        `Некорректный ответ Java: ${stdout}`
                    )
                );
            }
        })
    })
})

ipcMain.handle('window:minimize', e => BrowserWindow.fromWebContents(e.sender)?.minimize());

ipcMain.handle('window:toggle-maximize', e => {
    const window = BrowserWindow.fromWebContents(e.sender);
    if (!window) return;
    return window.isMaximized() ? window.unmaximize() : window.maximize();
})

ipcMain.handle('window:close', e => BrowserWindow.fromWebContents(e.sender)?.close());

ipcMain.handle('window:is-maximized', e => BrowserWindow.fromWebContents(e.sender)?.isMaximized() ?? false);

ipcMain.handle('is-packaged', () => app.isPackaged);

app.whenReady().then(() => {
    createWindow()

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    })
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
})