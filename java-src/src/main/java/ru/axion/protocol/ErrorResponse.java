package ru.axion.protocol;

public record ErrorResponse(
        String message,
        String stackTrace
) {
}
