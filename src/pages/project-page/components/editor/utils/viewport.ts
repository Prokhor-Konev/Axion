import { clamp } from 'lodash';

import { EDITOR_CONFIG } from '../config';
import { EditorViewport } from '../types';


/** Получить преобразования для viewport */
export const getViewportTransform = (viewport: EditorViewport, height: number) => {
    const offsetY = height / 2 * (1 - viewport.scale);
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

/** Приблизить viewport к определенной X координате */
export const zoomViewport = (viewport: EditorViewport, cursorX: number, factor: number): EditorViewport => {
    const nextScale = clamp(
        viewport.scale * factor,
        EDITOR_CONFIG.viewport.minZoom,
        EDITOR_CONFIG.viewport.maxZoom
    );
    const worldX = screenToWorldX(cursorX, viewport);
    return { scale: nextScale, offsetX: cursorX - worldX * nextScale };
};

/** Перетащить viewport (скролл по горизонтали) */
export const panViewport = (viewport: EditorViewport, deltaX: number): EditorViewport => ({
    ...viewport, offsetX: viewport.offsetX + deltaX
});