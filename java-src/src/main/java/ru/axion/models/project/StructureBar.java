package ru.axion.models.project;

import java.util.UUID;

public record StructureBar(
        UUID id,
        int number,
        UUID startNodeId,
        UUID endNodeId,
        double length,
        double area,
        double elastic,
        double stress
) {
}
