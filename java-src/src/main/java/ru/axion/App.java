package ru.axion;

import com.fasterxml.jackson.core.JsonProcessingException;
import ru.axion.module.ProjectsModule;
import ru.axion.module.SettingsModule;
import ru.axion.module.SystemModule;
import ru.axion.protocol.Dispatcher;
import ru.axion.protocol.Request;
import ru.axion.protocol.Response;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.InvalidPathException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

public class App {
    public static void main(String[] args) {
        if (args.length < 1 || args[0] == null)
            throw new IllegalArgumentException("Не указан базовый путь для хранения данных");

        try (
                BufferedReader reader = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
                BufferedWriter writer = new BufferedWriter(new OutputStreamWriter(System.out, StandardCharsets.UTF_8))
        ) {
            Path basePath = Paths.get(args[0]);
            Dispatcher dispatcher = new Dispatcher(List.of(
                    new SystemModule(),
                    new ProjectsModule(basePath),
                    new SettingsModule(basePath)
            ));
            String line;
            while ((line = reader.readLine()) != null) {
                try {
                    Request req = Request.parse(line);
                    Response res = dispatcher.dispatch(req);
                    writer.write(res.toJSON());
                    writer.newLine();
                    writer.flush();
                } catch (JsonProcessingException e) {
                    System.err.println(e.toString());
                }
            }
        } catch (IOException e) {
            System.err.println(e.toString());
            System.exit(1);
        } catch (InvalidPathException e) {
            throw new InvalidPathException("Не удалось преобразовать указанный путь", e.getCause().toString());
        }
    }
}