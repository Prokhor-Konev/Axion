package ru.axion.data;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

import java.io.IOException;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

public final class CounterStore {

    private final ObjectMapper mapper;
    private final Path file;

    public CounterStore(ObjectMapper mapper, Path dataDirectory) throws IOException {
        this.mapper = mapper;
        Files.createDirectories(dataDirectory);
        this.file = dataDirectory.resolve("counter.json");
        if (Files.notExists(file)) {
            save(0);
        }
    }

    public synchronized int get() throws IOException {
        return read();
    }

    public synchronized int increment() throws IOException {
        int value = Math.addExact(read(), 1);
        save(value);
        return value;
    }

    public synchronized int decrement() throws IOException {
        int value = Math.subtractExact(read(), 1);
        save(value);
        return value;
    }

    private int read() throws IOException {
        ObjectNode json = (ObjectNode) mapper.readTree(file.toFile());

        if (json == null
                || !json.has("value")
                || !json.get("value").isIntegralNumber()
                || !json.get("value").canConvertToInt()) {

            throw new IOException("Некорректный формат файла counter.json");
        }

        return json.get("value").intValue();
    }

    private void save(int value) throws IOException {
        ObjectNode json = mapper.createObjectNode();
        json.put("value", value);

        Path tempFile = Files.createTempFile(file.getParent(), "counter-", ".tmp");

        try {
            mapper.writerWithDefaultPrettyPrinter().writeValue(tempFile.toFile(), json);

            try {
                Files.move(
                        tempFile,
                        file,
                        StandardCopyOption.REPLACE_EXISTING,
                        StandardCopyOption.ATOMIC_MOVE
                );
            } catch (AtomicMoveNotSupportedException exception) {
                Files.move(
                        tempFile,
                        file,
                        StandardCopyOption.REPLACE_EXISTING
                );
            }
        } finally {
            Files.deleteIfExists(tempFile);
        }
    }
}