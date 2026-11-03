package ru.axion;

import com.fasterxml.jackson.databind.ObjectMapper;
import ru.axion.api.ApiDispatcher;
import ru.axion.api.ApiRequest;
import ru.axion.api.ApiResponse;
import ru.axion.data.CounterStore;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.NoSuchElementException;

public final class App {

    public static void main(String[] args) {
        try {
            run(args);
        } catch (Exception exception) {
            System.err.println(
                    "Не удалось запустить Axion Java API: "
                            + exception.getMessage()
            );
            System.exit(1);
        }
    }

    private static void run(String[] args) throws IOException {
        ObjectMapper mapper = new ObjectMapper();

        Path dataDirectory = resolveDataDirectory(args);

        CounterStore counterStore =
                new CounterStore(mapper, dataDirectory);

        ApiDispatcher dispatcher =
                new ApiDispatcher(counterStore);

        System.err.println("Axion Java API запущен");

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(
                        System.in,
                        StandardCharsets.UTF_8
                )
        )) {
            String line;

            while ((line = reader.readLine()) != null) {
                if (line.isBlank()) {
                    continue;
                }

                ApiResponse<?> response;

                try {
                    ApiRequest request =
                            mapper.readValue(line, ApiRequest.class);

                    if (request == null
                            || request.id() == null
                            || request.id().isBlank()) {

                        response = ApiResponse.failure(
                                null,
                                400,
                                "Не указан id запроса"
                        );
                    } else {
                        response = handleRequest(
                                request,
                                dispatcher
                        );
                    }
                } catch (Exception exception) {
                    response = ApiResponse.failure(
                            null,
                            400,
                            "Некорректный JSON-запрос"
                    );
                }

                System.out.println(
                        mapper.writeValueAsString(response)
                );
                System.out.flush();
            }
        }

        System.err.println("Axion Java API остановлен");
    }

    private static ApiResponse<?> handleRequest(
            ApiRequest request,
            ApiDispatcher dispatcher
    ) {
        try {
            Object data = dispatcher.dispatch(request);

            return ApiResponse.success(request.id(), data);

        } catch (NoSuchElementException exception) {
            return ApiResponse.failure(
                    request.id(),
                    404,
                    "Метод API не найден"
            );

        } catch (IllegalArgumentException exception) {
            return ApiResponse.failure(
                    request.id(),
                    400,
                    exception.getMessage()
            );

        } catch (Exception exception) {
            System.err.println(
                    "Ошибка API: " + exception.getMessage()
            );

            return ApiResponse.failure(
                    request.id(),
                    500,
                    "Внутренняя ошибка Java API"
            );
        }
    }

    private static Path resolveDataDirectory(String[] args) {
        for (int i = 0; i < args.length; i++) {
            if ("--data-dir".equals(args[i])) {
                if (i + 1 >= args.length
                        || args[i + 1].isBlank()) {

                    throw new IllegalArgumentException(
                            "После --data-dir необходимо указать путь"
                    );
                }

                return Path.of(args[i + 1])
                        .toAbsolutePath()
                        .normalize();
            }
        }

        return Path.of(
                System.getProperty("user.home"),
                ".axion"
        ).toAbsolutePath().normalize();
    }
}