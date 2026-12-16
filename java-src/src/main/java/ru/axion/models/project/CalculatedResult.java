package ru.axion.models.project;

import java.util.List;
import java.util.UUID;

public record CalculatedResult(
        UUID modelId,
        List<CalculatedNode> nodes,
        List<CalculatedBar> bars
) {
}
