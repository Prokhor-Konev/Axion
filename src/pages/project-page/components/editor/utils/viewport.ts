import { clamp } from 'lodash';

import { EDITOR_CONFIG } from '../config';
import { EditorViewport } from '../types';


/** Получить преобразования для viewport */
export const getViewportTransform = (viewport: EditorViewport, height: number) => {
    const offsetY = height / 2 * (1 - viewport.scale) + viewport.offsetY;
    return `translate(${viewport.offsetX} ${offsetY}) scale(${viewport.scale})`;
};

/** Мировые координаты в экранные со смещением */
export const worldToScreenX = (x: number, viewport: EditorViewport) => (
    x * viewport.scale + viewport.offsetX
);

/** Экранные координаты в мировые со смещением */
export const screenToWorldX = (x: number, viewport: EditorViewport) => (
    (x - viewport.offsetX) / viewport.scale
);

export const screenToWorldY = (y: number, viewport: EditorViewport, height: number) => {
    const centerY = height / 2 * (1 - viewport.scale);
    return (y - centerY - viewport.offsetY) / viewport.scale;
};


/** Приблизить viewport */
export const zoomViewport = (
    viewport: EditorViewport,
    cursorX: number,
    cursorY: number,
    factor: number,
    height: number
): EditorViewport => {
    const scale = clamp(
        viewport.scale * factor,
        EDITOR_CONFIG.viewport.minZoom,
        EDITOR_CONFIG.viewport.maxZoom
    );
    const worldX = screenToWorldX(cursorX, viewport);
    const worldY = screenToWorldY(cursorY, viewport, height);

    const nextCenterY = height / 2 * (1 - scale)

    return {
        scale,
        offsetX: cursorX - worldX * scale,
        offsetY: cursorY - worldY * scale - nextCenterY
    };
};

/** Перетащить viewport */
export const panViewport = (viewport: EditorViewport, deltaX: number, deltaY: number): EditorViewport => ({
    ...viewport, offsetX: viewport.offsetX + deltaX, offsetY: viewport.offsetY + deltaY
});