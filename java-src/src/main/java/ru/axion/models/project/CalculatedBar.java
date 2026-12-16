package ru.axion.models.project;

import java.util.UUID;

public record CalculatedBar(
        UUID barId,
        Polynomial nx,
        Polynomial sigmaX,
        Polynomial ux
) {
}
