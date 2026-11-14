package ru.axion.protocol;

import ru.axion.module.AxionModule;

import javax.annotation.Nonnull;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Dispatcher {
    private final Map<String, Handler> handlers = new HashMap<>();

    public Dispatcher(List<AxionModule> modules) {
        for (AxionModule module : modules) {
            if (module == null) continue;
            Class<?> cl = module.getClass();
            Method[] methods = cl.getDeclaredMethods();
            for (Method method : methods) {
                AxionHandler a = method.getAnnotation(AxionHandler.class);
                if (a == null) continue;
                String key = a.moduleName() + '.' + a.methodName();
                if (handlers.containsKey(key)) {
                    throw new IllegalStateException(String.format(
                            "Ошибка дублирования модуля и метода %1$s.%2$s%n",
                            a.moduleName(),
                            a.methodName()
                    ));
                }
                handlers.put(key, new Handler(module, method));
            }
        }
    }

    @Nonnull
    public Response dispatch(Request req) {
        String id = req == null || req.id() == null
                ? "-1"
                : req.id();
        if (!Request.isValid(req)) return Response.failure(
                id,
                "INVALID_REQUEST",
                "Некорректный запрос"
        );
        String key = req.module() + '.' + req.method();
        Handler handler = handlers.get(key);
        if (handler == null) return Response.failure(
                id,
                "HANDLER_NOT_FOUND",
                "Указанный модуль и метод не найден"
        );
        try {
            Object res = handler.method().invoke(handler.module(), req);
            if (!(res instanceof Response)) return Response.failure(
                    id,
                    "METHOD_RETURN_ERROR",
                    String.format("Указанный метод %1$s не возвращает Response", key)
            );
            return (Response) res;
        } catch (IllegalAccessException e) {
            return Response.failure(
                    id,
                    "FORBIDDEN_REQUEST",
                    "Нет доступа к выполнению метода",
                    e
            );
        } catch (InvocationTargetException e) {
            Throwable cause = e.getCause() != null ? e.getCause() : e;
            String message = cause.getMessage() != null ? cause.getMessage() : cause.toString();

            return Response.failure(
                    id,
                    "ERROR_REQUEST",
                    message,
                    cause
            );
        }
    }
}