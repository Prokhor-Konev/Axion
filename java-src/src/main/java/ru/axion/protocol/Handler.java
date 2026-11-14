package ru.axion.protocol;

import ru.axion.module.AxionModule;

import java.lang.reflect.Method;

public record Handler(
        AxionModule module,
        Method method
) {
}