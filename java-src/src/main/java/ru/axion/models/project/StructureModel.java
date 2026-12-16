package ru.axion.models.project;

import java.util.List;
import java.util.UUID;

public record StructureModel(
        UUID id,
        List<StructureNode> nodes,
        List<StructureBar> bars,
        List<StructureSupport> supports,
        List<StructureForce> forces,
        List<StructureDistributedLoad> distributedLoads
) {
    public static StructureModel createEmpty() {
        return new StructureModel(UUID.randomUUID(), List.of(), List.of(), List.of(), List.of(), List.of());
    }
}
