package ru.axion.api;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiResponse<T>(
        String id,
        int status,
        T data,
        String error
) {
    public static <T> ApiResponse<T> success(String id, T data) {
        return new ApiResponse<>(id, 200, data, null);
    }

    public static <T> ApiResponse<T> failure(String id, int status, String error) {
        return new ApiResponse<>(id, status, null, error);
    }
}