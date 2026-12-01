package ru.axion.models.settings;

public record PanelSetting(
        PanelType type,
        PanelPosition position,
        String name,
        boolean visible,
        boolean collapsed,
        int order
) {
}