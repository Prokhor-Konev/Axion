package ru.axion.services;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.node.ObjectNode;
import ru.axion.models.Project;
import ru.axion.utils.JSONUtils;

import javax.annotation.Nonnull;
import javax.lang.model.type.NullType;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

public class FileService {
    private FileService() {
    }

    @Nonnull
    public static ServiceRes<List<Path>> getJSONFilesList(Path directory) {
        try (Stream<Path> paths = Files.list(directory)) {
            return ServiceRes.ok(paths.filter(Files::isRegularFile).filter(p -> p.getFileName().toString().endsWith(".json")).toList());
        } catch (IOException e) {
            return ServiceRes.fail(List.of(), "Не удалось получить доступ к данным", e);
        }
    }

    @Nonnull
    public static <T> ServiceRes<T> getJSONContent(Path path, Class<T> classType) {
        try {
            String content = Files.readString(path);
            try {
                return ServiceRes.ok(JSONUtils.MAPPER.readValue(content, classType));
            } catch (JsonProcessingException e) {
                return ServiceRes.fail(null, "Не удалось преобразовать данные " + path.getFileName() + " в JSON", e);
            }
        } catch (IOException e) {
            return ServiceRes.fail(null, "Не удалось прочитать файл: " + path.getFileName(), e);
        }
    }

    @Nonnull
    public static ServiceRes<List<Project>> getProjectsList(List<Path> projectFiles) {
        try (Stream<ServiceRes<Project>> projectsStream = projectFiles.stream().map(p -> getJSONContent(p, Project.class))) {
            List<ServiceRes<Project>> responses = projectsStream.toList();
            List<Project> projects = new ArrayList<>();
            List<ServiceError> warnings = new ArrayList<>();
            responses.forEach(r -> {
                if (!r.hasError()) projects.add(r.data());
                else warnings.add(r.error());
            });
            return ServiceRes.warn(projects, warnings);
        }
    }

    @Nonnull
    public static ServiceRes<Void> createJSONFile(String filename, Path directory, Object data) {
        Path savePath = directory.resolve(filename.endsWith(".json") ? filename : filename + ".json");
        try {
            try {
                String content = JSONUtils.PRETTY_MAPPER.writeValueAsString(data);
                Files.writeString(savePath, content);
                return ServiceRes.ok(null);
            } catch (JsonProcessingException e) {
                return ServiceRes.fail(null, "Не удалось преобразовать объект в JSON", e);
            }
        } catch (IOException e) {
            return ServiceRes.fail(null, "Не удалось записать данные в файл", e);
        }
    }

    @Nonnull
    public static ServiceRes<Boolean> deleteFile(Path filePath) {
        try {
            boolean deleted = Files.deleteIfExists(filePath);
            return ServiceRes.ok(deleted);
        } catch (IOException e) {
            return ServiceRes.fail(false, "Нет доступа к указанному файлу", e);
        }
    }

    @Nonnull
    public static ServiceRes<Project> getProject(Path projectPath) {
        return getJSONContent(projectPath, Project.class);
    }

    @Nonnull
    public static ServiceRes<Project> updateProject(Path projectPath, Map<String, Object> params) {
        ServiceRes<Project> projectRes = getProject(projectPath);
        if (projectRes.hasError()) return ServiceRes.fail(
                null,
                projectRes.error().message(),
                projectRes.error().cause()
        );
        Project project = projectRes.data();

        try {
            ObjectNode projectNode = JSONUtils.MAPPER.valueToTree(project);
            for (Map.Entry<String, Object> entry : params.entrySet()) {
                String field = entry.getKey();
                switch (field) {
                    case "name", "previewData" ->
                            projectNode.set(field, JSONUtils.MAPPER.valueToTree(entry.getValue()));
                    default -> {
                        return ServiceRes.fail(null, "Недопустимое поле: " + field, null);
                    }
                }
            }
            projectNode.put("updatedAt", Instant.now().toString());
            Project updatedProject = JSONUtils.MAPPER.treeToValue(projectNode, Project.class);
            ServiceRes<Void> saveRes = createJSONFile(project.id().toString(), projectPath.getParent(), updatedProject);
            if (saveRes.hasError()) return ServiceRes.fail(null, saveRes.error().message(), saveRes.error().cause());
            return ServiceRes.ok(updatedProject);
        } catch (JsonProcessingException e) {
            return ServiceRes.fail(null, "Не удалось обновить проект", e);
        }
    }
}
