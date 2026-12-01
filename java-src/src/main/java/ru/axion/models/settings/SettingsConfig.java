package ru.axion.models.settings;

import java.util.List;

public record SettingsConfig(
        String theme,
        List<PanelSetting> panels,
        List<String> tabs
) {
}
