package ru.axion.models.project;

import java.util.List;

public record StructureModel(
        List<StructureNode> nodes,
        List<StructureBar> bars,
        List<StructureSupport> supports,
        List<StructureForce> forces,
        List<StructureDistributedLoad> distributedLoads
) {
    public static StructureModel createEmpty() {
        return new StructureModel(
                List.of(), List.of(), List.of(),
                List.of(), List.of()
        );
    }
}
