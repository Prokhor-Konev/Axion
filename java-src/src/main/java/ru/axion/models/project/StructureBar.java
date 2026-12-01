package ru.axion.models.project;

import java.util.UUID;

public record StructureBar(
        UUID id,
        int number,
        UUID startNodeId,
        UUID endNodeId,
        float length,
        float area,
        float elastic,
        float stress
) {
}
