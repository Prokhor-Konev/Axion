import { v4 } from 'uuid';

import { JavaProcessManager } from './java-process/java-process.manager.js';


export interface ApiError {
    message: string;
    stackTrace: string | null;
}

interface ApiSuccess<T extends Record<string, unknown> | void> {
    id: string;
    success: true;
    code: "OK" | "WARN_OK";
    data: T extends void ? {} : T;
    error: null;
    warnings: ApiError[] | null;
}

interface ApiFailure {
    id: string;
    success: false;
    code: string;
    data: null;
    error: ApiError;
    warnings: null;
}

export type ApiResponse<T extends Record<string, unknown> | void> = ApiSuccess<T> | ApiFailure;

interface PendingRequest {
    resolve: (response: ApiResponse<any>) => void;
    timeout: NodeJS.Timeout;
}

export class Transport {
    private readonly pending = new Map<string, PendingRequest>();

    constructor(
        private readonly java: JavaProcessManager,
        private readonly requestTimeout = 30_000
    ) {
        java.on('message', this.handleMessageRecieve);
        java.on('exit', this.handleProcessExit);
    }

    private handleMessageRecieve = (message: string) => {
        let response: ApiResponse<any>;
        
        try {
            response = JSON.parse(message);
        } catch { return; }
        
        if (!response.id) return;
        
        const pending = this.pending.get(response.id);
        if (!pending) return;
        clearTimeout(pending.timeout);
        this.pending.delete(response.id);
        // console.log(`\x1b[034m[AXION JAVA]\x1b[0m Ответ: ${JSON.stringify(response)}`);
        pending.resolve(response);
    }

    async execute<T extends Record<string, unknown>>(path: string, params: Record<string, unknown> = {}): Promise<ApiResponse<T>> {
        const id = v4();
        const parts = path.split('.').map(p => p.trim());
        const module = parts[0], method = parts[1] ?? '';

        if (!module || !method) return this.failure(id, "INVALID_PATH", "Указанный путь до метода API не корректен");
        if (!this.java.isReady) return this.failure(id, "JAVA_NOT_READY", "Процесс Java не готов к выполнению");

        const request = { id, module, method, params: params };

        return new Promise<ApiResponse<T>>((resolve) => {
            const timeout = setTimeout(() => {
                this.pending.delete(id);
                resolve(this.failure(id, "TIMEOUT", `Время запроса истекло по истечению ${this.requestTimeout}мс`))
            }, this.requestTimeout)

            this.pending.set(id, { resolve, timeout });

            try {
                // console.log(`\x1b[034m[AXION JAVA]\x1b[0m Запрос: ${JSON.stringify(request)}`)
                this.java.send(JSON.stringify(request))
            } catch (e) {
                const pending = this.pending.get(id);
                if (!pending) return;
                clearTimeout(pending.timeout);
                this.pending.delete(id);
                resolve(this.failure(id, 'WRITE_ERROR', e instanceof Error ? e.message : `${e}`));
            }
        })
    }

    private handleProcessExit = () => {
        for (const [id, pending] of this.pending) {
            clearTimeout(pending.timeout);
            pending.resolve(this.failure(id, 'JAVA_EXIT', "Java процесс завершился"));
        }
        this.pending.clear();
    }

    private failure(id: string, code: string, message: string): ApiFailure {
        return {
            id, code,
            success: false,
            data: null,
            error: { message, stackTrace: null },
            warnings: null
        } satisfies ApiFailure;
    }
}