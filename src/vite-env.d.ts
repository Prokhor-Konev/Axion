/// <reference types="vite/client" />

interface Window {
    app: {
        getAppVersion: () => Promise<string>,
        isPackaged: () => Promise<boolean>,
        ready: () => void,
        window: {
            toggleMaximize: () => void,
            minimize: () => void,
            close: () => void,
            isMaximized: () => Promise<boolean>
        },
        api: {
            execute<T extends Record<string, unknown>>(
                path: string,
                params?: Record<string, unknown>
            ): Promise<ApiResponse<T>>;
        }
    }
}