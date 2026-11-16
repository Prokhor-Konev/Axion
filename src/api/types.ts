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

export interface ApiRequest<T extends Record<string, unknown>> {
    id: string;
    module: string;
    method: string;
    params: T;
}