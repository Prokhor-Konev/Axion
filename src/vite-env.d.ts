/// <reference types="vite/client" />

interface JavaPingResult {
    status: string;
    message: string;
    javaVersion: string;
}

interface Window {
    app: {
        getAppVersion: () => Promise<string>,
        getJavaVersion: () => Promise<string>,
        pingJava: () => Promise<JavaPingResult>,
        isPackaged: () => Promise<boolean>,
        window: {
            toggleMaximize: () => void,
            minimize: () => void,
            close: () => void,
            isMaximized: () => Promise<boolean>
        }
    }
}