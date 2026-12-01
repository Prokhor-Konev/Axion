package ru.axion.services;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import ru.axion.utils.JSONUtils;

import java.util.List;
import java.util.Map;
import java.util.Objects;

public class ObjectService<T> {
    private final ObjectMapper MAPPER = JSONUtils.PRETTY_MAPPER;
    private final Class<T> type;
    private final ObjectNode source;

    private ObjectService(T source) {
        Objects.requireNonNull(source, "Источник обновления не может быть null");

        this.type = (Class<T>) source.getClass();
        this.source = MAPPER.valueToTree(source);
    }

    public static <T> ObjectService<T> operatate(T source) {
        return new ObjectService<T>(source);
    }

    public ObjectService<T> updateFields(
            List<String> updateFields,
            Map<String, ?> target
    ) {
        Objects.requireNonNull(updateFields, "Список разрешенных для обновления полей не может быть null");
        Objects.requireNonNull(target, "Цель обновления не может быть null");

        for (String key : updateFields) {
            if (target.containsKey(key)) {
                source.set(key, MAPPER.valueToTree(target.get(key)));
            }
        }

        return this;
    }

    public ObjectService<T> updateListField(
            String listField,
            String findBy,
            List<String> updateFields,
            Map<String, ?> target
    ) {
        Objects.requireNonNull(listField, "Списковое поле не может быть null");
        Objects.requireNonNull(findBy, "Поле поиска не может быть null");
        Objects.requireNonNull(updateFields, "Список разрешенных для обновления полей не может быть null");
        Objects.requireNonNull(target, "Цель обновления не может быть null");

        if (!target.containsKey(findBy)) throw new IllegalArgumentException(
                "Цель обновления не содержит поле: " + findBy
        );

        JsonNode listNode = source.get(listField);

        if (!(listNode instanceof ArrayNode array)) throw new IllegalArgumentException(
                "Поле не является списком:  " + listField
        );

        JsonNode identifier = MAPPER.valueToTree(target.get(findBy));
        ObjectNode matched = null;

        for (JsonNode item : array) {
            if (!(item instanceof ObjectNode object)) continue;

            if (identifier.equals(object.get(findBy))) {
                if (matched != null) throw new IllegalStateException(
                        "По значению поля найдено несколько объектов:  " + findBy
                );
                matched = object;
            }
        }

        if (matched == null) throw new IllegalArgumentException(
                "Объектов по значению поля не найдено: " + findBy
        );

        List<String> fields = updateFields.stream()
                .filter(field -> !field.equals(findBy))
                .toList();

        for (String key : fields) {
            if (target.containsKey(key)) {
                matched.set(key, MAPPER.valueToTree(target.get(key)));
            }
        }

        return this;
    }

    public T get() {
        try {
            return MAPPER.treeToValue(source, type);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Ошибка преобразования данных в " + type.getSimpleName(), e);
        }
    }
}
