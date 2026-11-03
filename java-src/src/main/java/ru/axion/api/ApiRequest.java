package ru.axion.api;

import com.fasterxml.jackson.databind.JsonNode;

public record ApiRequest(
        String id,
        String method,
        JsonNode params
) {}