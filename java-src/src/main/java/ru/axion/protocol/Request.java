package ru.axion.protocol;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import ru.axion.utils.JSONUtils;

import javax.annotation.Nullable;

import java.util.Map;

public record Request(
        String id,
        String module,
        String method,
        Map<String, Object> params
) {

    public static @Nullable Request parse(String line) throws JsonProcessingException {
        return JSONUtils.MAPPER.readValue(line, Request.class);
    }

    public static boolean isValid(Request r) {
        return r != null
                && r.id() != null
                && !r.id().isBlank()
                && r.module() != null
                && !r.module().isBlank()
                && r.method() != null
                && !r.method().isBlank();
    }
}
