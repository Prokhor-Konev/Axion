package ru.axion.services;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public record ServiceRes<T>(
        T data,
        List<ServiceError> warnings,
        ServiceError error
) {
    public boolean hasError() {
        return error != null;
    }

    public boolean hasWarnings() {
        return warnings != null && !warnings.isEmpty();
    }

    public static <S> ServiceRes<S> ok(S data) {
        return new ServiceRes<>(data, List.of(), null);
    }

    public static <S> ServiceRes<S> fail(S data, String errorMessage, Throwable e) {
        return new ServiceRes<>(data, List.of(), new ServiceError(errorMessage, e));
    }

    public static <S> ServiceRes<S> warn(S data, List<ServiceError> warnings) {
        return new ServiceRes<>(data, warnings, null);
    }
}