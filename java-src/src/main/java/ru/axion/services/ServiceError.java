package ru.axion.services;

public record ServiceError(
        String message,
        Throwable cause
) {
}
