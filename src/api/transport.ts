import { ApiResponse } from './types';


export const transport = {
    execute: <T extends Record<string, unknown>>(
        path: string,
        params?: Record<string, unknown>
    ): Promise<ApiResponse<T>> => window.app.api.execute<T>(path, params)
}