package ru.axion.module;

import ru.axion.protocol.AxionHandler;
import ru.axion.protocol.Request;
import ru.axion.protocol.Response;

import java.util.Map;

public class SystemModule implements AxionModule {
    @AxionHandler(moduleName = "system", methodName = "ping")
    public Response ping(Request req) {
        return Response.success(req.id(), Map.of("message", "pong"));
    }
}
