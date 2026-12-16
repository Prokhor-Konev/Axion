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
        margin: 80,
        default: {
            scale: 1,
            offsetX: 0,
            offsetY: 0
        } as EditorViewport
    },
    /** Базовые значения */
    defaults: {
        bar: {
            length: 1,
            area: 1,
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
            widthByRank: 20 * 7,
            heightByRank: 40,
            numberOffset: 80,
            numberRadius: 12,
            lengthOffset: 40,
            arrowSize: 8,
            fontSize: 16
        },
        node: {
            radius: 6,
            interactionSize: 16,
            numberOffset: 30,
            numberW: 16,
            numberH: 20
        },
        support: {
            width: 32,
            height: 28,
            interactionSize: 32,
            hatchStep: 8
        },
        force: {
            fontSize: 16,
            lineLength: 24,
            arrowHeadLength: 16,
            height: 4,
            arrowHeadHalfHeight: 8  
        },
        distributedLoad: {
            fontSize: 16,
            valueOffset: 10,
            arrowLength: 20,
            lineLength: 10,
            arrowHeadLength: 10,
            height: 2,
            arrowHeadHalfHeight: 6,
            nodeOffset: 4
        }
    },
    /** Настройки эпюр */
    diagramms: {
        baseHeight: 40,
        maxBaseHeight: 320,
        gap: 80,
        zeroLineOffset: 20,
        baseScale: 1,
        minScale: 0.2,
        maxScale: 5,
        hatchStep: 10,
        valueOffset: 20,
        fontSize: 16,
        inValueOffest: 10,
        zoomFactor: 0.1
    }
};