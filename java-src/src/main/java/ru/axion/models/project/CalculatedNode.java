package ru.axion.models.project;

import java.util.UUID;

public record CalculatedNode(
        UUID nodeId,
        double ux
) {
}
