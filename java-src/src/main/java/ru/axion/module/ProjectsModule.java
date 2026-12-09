package ru.axion.module;

import ru.axion.models.project.StructureModel;
import ru.axion.protocol.AxionHandler;
import ru.axion.protocol.Request;
import ru.axion.protocol.Response;
import ru.axion.models.project.Project;
import ru.axion.services.FileService;
import ru.axion.services.ObjectService;
import ru.axion.services.ServiceRes;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public class ProjectsModule implements AxionModule {
    private final Path projectsDirectory;

    public ProjectsModule(Path baseDirectory) {
        this.projectsDirectory = baseDirectory.resolve("projects");
        try {
            Files.createDirectories(this.projectsDirectory);
        } catch (IOException e) {
            throw new RuntimeException("Не удалось получить доступ к папке сохранения проектов", e);
        }
    }

    private Path getProjectPath(Request req) {
        if (req.params() == null || req.params().isEmpty())
            throw new IllegalArgumentException("Отсутствует параметр id");
        String projectId = (String) req.params().get("id");
        if (projectId == null || projectId.isBlank()) throw new IllegalArgumentException("Отсутствует параметр id");
        UUID id;
        try {
            id = UUID.fromString(projectId);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Некорректный идентификатор проекта");
        }
        return projectsDirectory.resolve(id + ".json");
    }

    @SuppressWarnings("unused")
    @AxionHandler(moduleName = "projects", methodName = "fetch")
    public Response fetchProjects(Request req) {
        ServiceRes<List<Path>> files = FileService.getJSONFilesList(this.projectsDirectory);
        if (files.hasError()) throw new RuntimeException(files.error().message(), files.error().cause());
        ServiceRes<List<Project>> projects = FileService.getProjectsList(files.data());
        if (projects.hasError()) throw new RuntimeException(projects.error().message(), projects.error().cause());
        if (projects.hasWarnings()) return Response.successWithWarnings(
                req.id(),
                Map.of("projects", projects.data()),
                projects.warnings()
        );
        return Response.success(req.id(), Map.of("projects", projects.data()));
    }

    @SuppressWarnings("unused")
    @AxionHandler(moduleName = "projects", methodName = "get")
    public Response getProject(Request req) {
        Path projectPath = getProjectPath(req);
        ServiceRes<Project> project = FileService.getProject(projectPath);
        if (project.hasError()) throw new RuntimeException(project.error().message(), project.error().cause());
        return Response.success(req.id(), Map.of("project", project.data()));
    }

    @SuppressWarnings("unused")
    @AxionHandler(moduleName = "projects", methodName = "create")
    public Response createProject(Request req) {
        String projectName = req.params() != null
                ? (String) req.params().getOrDefault("name", null)
                : null;
        Project project = Project.create(projectName);
        ServiceRes<Void> serviceRes = FileService.createJSONFile(project.id().toString(), projectsDirectory, project);
        if (serviceRes.hasError()) throw new RuntimeException(serviceRes.error().message(), serviceRes.error().cause());
        return Response.success(req.id(), Map.of("project", project));
    }

    @SuppressWarnings("unused")
    @AxionHandler(moduleName = "projects", methodName = "delete")
    public Response deleteProject(Request req) {
        Path projectPath = getProjectPath(req);
        ServiceRes<Boolean> deleteRes = FileService.deleteFile(projectPath);
        if (deleteRes.hasError()) throw new RuntimeException(deleteRes.error().message(), deleteRes.error().cause());
        if (!deleteRes.data()) throw new RuntimeException("Проект не найден");
        return Response.success(req.id(), Map.of("deleted", true));
    }

    @SuppressWarnings("unused")
    @AxionHandler(moduleName = "projects", methodName = "update")
    public Response updateProject(Request req) {
        Path projectPath = getProjectPath(req);
        Map<String, Object> params = new HashMap<>(req.params());
        params.remove("id");
        ServiceRes<Project> updateRes = FileService.updateProject(projectPath, params);
        if (updateRes.hasError()) throw new RuntimeException(updateRes.error().message(), updateRes.error().cause());
        return Response.success(req.id(), Map.of("project", updateRes.data()));
    }

    @AxionHandler(moduleName = "projects", methodName = "updateModel")
    public Response updateModel(Request req) {
        Path projectPath = getProjectPath(req);
        ServiceRes<Project> prj = FileService.getProject(projectPath);
        if (prj.hasError()) throw new RuntimeException(prj.error().message(), prj.error().cause());
        StructureModel updatedModel = ObjectService
                .operatate(prj.data().model())
                .updateFields(
                        List.of("bars", "nodes", "supports", "forces", "distributedLoads"),
                        req.params()
                ).get();
        Project updatedProject = ObjectService
                .operatate(prj.data())
                .updateFields(List.of("model"), Map.of("model", updatedModel))
                .get();
        return Response.success(req.id(), Map.of("project", updatedProject));
    }

}
