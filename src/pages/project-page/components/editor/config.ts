import { DivideChoices, EditorViewport } from './types';


export const EDITOR_CONFIG = {
    /** Настройки сетки */
    grid: {
        minorStep: 20,
        majorStepMultiplier: 5,
    },
    /** Привязка элементов */
    snapping: {
        maxDistance: 20 * 3
    },
    /** Настройки камеры */
    viewport: {
        minZoom: 0.2,
        maxZoom: 5,
        zoomFactor: 1.2,
        default: {
            scale: 1,
            offsetX: 0
        } as EditorViewport
    },
    /** Базовые значения */
    defaults: {
        bar: {
            length: 1,
            area: 0.3,
            elastic: 1,
            stress: 1,
        },
        divideChoices: {
            count: 2,
            length: 'divide',
            area: 'keep',
            elastic: 'keep',
            stress: 'keep'
        } as DivideChoices,
        forceValue: 1,
        distributedLoadValue: 1
    },
    /** Отображаемые размеры */
    dimensions: {
        bar: {
            widthByRank: 20 * 3,
            heightByRank: 12
        },
        node: {
            radius: 6,
            interactionSize: 16
        },
        supportSize: 20 * 2
    },
};