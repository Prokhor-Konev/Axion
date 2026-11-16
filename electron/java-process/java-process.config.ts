import { app } from 'electron';
import path from 'node:path';


export const JavaProcessConfig = {
    get javaPath(): string {
        return app.isPackaged
            ? path.resolve(process.resourcesPath, 'runtime', 'bin', 'java.exe')
            : path.resolve(app.getAppPath(), 'resources', 'runtime', 'bin', 'java.exe')
    },
    get jarPath(): string {
        return app.isPackaged
            ? path.resolve(process.resourcesPath, 'axion-java.jar')
            : path.resolve(app.getAppPath(), 'java-src', 'target', 'axion-java.jar')
    },
    get cwd(): string {
        return path.resolve(app.getPath('userData'), 'data')
    },

    restartDelay: 5_000
}