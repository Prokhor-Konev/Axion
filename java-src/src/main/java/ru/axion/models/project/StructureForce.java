package ru.axion.models.project;

import java.util.UUID;

public record StructureForce(
        UUID id,
        UUID nodeId,
        float value
) {
}
