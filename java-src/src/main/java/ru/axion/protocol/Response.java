package ru.axion.protocol;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import ru.axion.services.ServiceError;
import ru.axion.utils.ExceptionUtils;
import ru.axion.utils.JSONUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public record Response(
        String id,
        boolean success,
        String code,
        Map<String, Object> data,
        ErrorResponse error,
        List<ErrorResponse> warnings
) {
    private static final ObjectMapper MAPPER = JSONUtils.MAPPER;

    public Response {
        if (success && (error != null || data == null)) {
            throw new IllegalArgumentException("Успешный ответ не должен содержать error и должен содержать data");
        }
        if (!success && (error == null || data != null)) {
            throw new IllegalArgumentException("Ошибочный ответ должен содержать error и не должен содержать data");
        }
    }

    public String toJSON() throws JsonProcessingException {
        return MAPPER.writeValueAsString(this);
    }

    public static Response failure(String id, String code, String errorMessage) {
        return new Response(id, false, code, null, new ErrorResponse(errorMessage, null), null);
    }

    public static Response failure(String id, String code, String errorMessage, Throwable e) {
        return new Response(id, false, code, null, new ErrorResponse(errorMessage, ExceptionUtils.getStackTrace(e)), null);
    }

    public static Response success(String id, Map<String, Object> data) {
        return new Response(id, true, "OK", data, null, null);
    }

    public static Response successWithWarnings(String id, Map<String, Object> data, List<ServiceError> warnings) {
        List<ErrorResponse> warningsList = new ArrayList<>();
        for (ServiceError warning : warnings) {
            warningsList.add(new ErrorResponse(warning.message(), ExceptionUtils.getStackTrace(warning.cause())));
        }
        return new Response(id, true, "WARN_OK", data, null, warningsList);
    }
}
