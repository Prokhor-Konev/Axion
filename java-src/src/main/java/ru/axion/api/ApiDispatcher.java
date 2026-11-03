package ru.axion.api;

import ru.axion.data.CounterStore;

import java.io.IOException;
import java.util.Map;
import java.util.NoSuchElementException;

public final class ApiDispatcher {

    private final CounterStore counterStore;

    public ApiDispatcher(CounterStore counterStore) {
        this.counterStore = counterStore;
    }

    public Object dispatch(ApiRequest request) throws IOException {
        if (request == null
                || request.method() == null
                || request.method().isBlank()) {

            throw new IllegalArgumentException(
                    "Не указан метод API"
            );
        }

        return switch (request.method()) {
            case "counter.get" -> Map.of("value", counterStore.get());

            case "counter.increment" -> Map.of("value", counterStore.increment());

            case "counter.decrement" -> Map.of("value", counterStore.decrement());

            default -> throw new NoSuchElementException(
                    "Неизвестный метод API"
            );
        };
    }
}