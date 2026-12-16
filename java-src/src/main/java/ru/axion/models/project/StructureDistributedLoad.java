package ru.axion.models.project;

import java.util.UUID;

public record StructureDistributedLoad(
        UUID id,
        UUID barId,
        double value
) {
}
