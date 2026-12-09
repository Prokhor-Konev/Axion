package ru.axion.module;

import ru.axion.models.settings.SettingsConfig;
import ru.axion.models.settings.PanelPosition;
import ru.axion.models.settings.PanelSetting;
import ru.axion.models.settings.PanelType;
import ru.axion.protocol.AxionHandler;
import ru.axion.protocol.Request;
import ru.axion.protocol.Response;
import ru.axion.services.FileService;
import ru.axion.services.ObjectService;
import ru.axion.services.ServiceRes;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

public class SettingsModule implements AxionModule {
    private final SettingsConfig BASE_CONFIG = new SettingsConfig(
            "dark",
            List.of(
                    new PanelSetting(
                            PanelType.TOOLS,
                            PanelPosition.LEFT,
                            "Инструменты",
                            true,
                            false,
                            0
                    ),
                    new PanelSetting(
                            PanelType.PROJECT,
                            PanelPosition.LEFT,
                            "Проект",
                            true,
                            false,
                            0
                    ),
                    new PanelSetting(
                            PanelType.STRUCTURE,
                            PanelPosition.RIGHT,
                            "Структура",
                            true,
                            false,
                            1
                    ),
                    new PanelSetting(
                            PanelType.PROPERTIES,
                            PanelPosition.RIGHT,
                            "Свойства",
                            true,
                            false,
                            0
                    )
            ),
            List.of()
    );
    private final Path settingsDirectory;
    private final Path settingsPath;

    public SettingsModule(Path baseDirectory) {
        this.settingsDirectory = baseDirectory;
        this.settingsPath = settingsDirectory.resolve("settings.json");
        try {
            Files.createDirectories(baseDirectory);
        } catch (IOException e) {
            throw new RuntimeException("Не удалось получить доступ к папке сохранения настроек", e);
        }
    }

    @SuppressWarnings("unused")
    @AxionHandler(moduleName = "settings", methodName = "get")
    public Response get(Request req) {
        if (!settingsPath.toFile().exists()) {
            ServiceRes<Void> configCreate = FileService.createJSONFile("settings.json", settingsDirectory, BASE_CONFIG);
            if (configCreate.hasError()) throw new RuntimeException(
                    configCreate.error().message(), configCreate.error().cause()
            );
        }
        ServiceRes<SettingsConfig> config = FileService.getJSONContent(settingsPath, SettingsConfig.class);
        if (config.hasError()) {
            FileService.deleteFile(settingsPath);
            return get(req);
        }
        if (config.hasWarnings()) return Response.successWithWarnings(
                req.id(),
                Map.of("config", config.data()),
                config.warnings()
        );
        return Response.success(req.id(), Map.of("config", config.data()));
    }

    @SuppressWarnings("unused")
    @AxionHandler(moduleName = "settings", methodName = "updatePanel")
    public Response updatePanel(Request req) {
        ServiceRes<SettingsConfig> config = FileService.getJSONContent(settingsPath, SettingsConfig.class);
        if (config.hasError()) throw new RuntimeException(config.error().message(), config.error().cause());
        SettingsConfig updatedConfig = ObjectService
                .operatate(config.data())
                .updateListField("panels", "type", List.of("visible", "collapsed", "order"), req.params())
                .get();
        ServiceRes<Void> create = FileService.createJSONFile("settings.json", settingsDirectory, updatedConfig);
        if (create.hasError()) throw new RuntimeException(create.error().message(), create.error().cause());
        return Response.success(req.id(), Map.of("config", updatedConfig));
    }
}
