export interface ApiError {
    message: string;
    stackTrace: string;
}

interface ApiSuccess<T extends Record<string, any>> {
    id: string;
    success: true;
    code: "OK" | "WARN_OK";
    data: T;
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

export type ApiResponse<T extends Record<string, any>> = ApiSuccess<T> | ApiFailure;

export interface ApiRequest<T extends Record<string, any>> {
    id: string;
    module: string;
    method: string;
    params: T;
}

export interface ApiMethod {
    params: Record<string, any>;
    data: Record<string, any>;
}

export type ApiStructure = Record<string, ApiMethod>;