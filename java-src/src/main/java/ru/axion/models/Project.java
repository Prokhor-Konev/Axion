package ru.axion.models;

import java.time.Instant;
import java.util.UUID;

public record Project(
        UUID id,
        String name,
        String previewData,
        Object settings,
        Instant createdAt,
        Instant updatedAt,
        Object model,
        Object results
) {
    public static Project create(String name) {
        UUID id = UUID.randomUUID();
        Instant now = Instant.now();
        String projectName = name != null && !name.isBlank() ? name : "Новый проект";
        return new Project(
                id,
                projectName,
                null,
                null,
                Instant.now(),
                Instant.now(),
                null,
                null
        );
    }
}
