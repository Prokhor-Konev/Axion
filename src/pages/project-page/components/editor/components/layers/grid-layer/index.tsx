import React, { useMemo } from 'react';
import { useShallow } from 'zustand/shallow';

import { useEditorViewportStore } from '@store/editor-viewport.store';
import { hexToRGB, useTheme } from '@themes';

import { EDITOR_CONFIG } from '../../../config';
import { EditorLayerProps } from '../../../types';
import s from './styles.module.scss';


const getGridPositions = (size: number, step: number, offset = 0): number[] => {
    if (step <= 0 || size <= 0) return [];
    const first = ((offset % step) + step) % step;
    const count = Math.ceil((size - first) / step);

    return Array.from({ length: Math.max(0, count) }, (_, i) => first + i * step);
};

export const GridLayer: React.FC<EditorLayerProps> = ({ width, height }) => {
    const viewport = useEditorViewportStore(useShallow(s => s.viewport));

    const { theme } = useTheme();
    const rgbBG = hexToRGB(theme.colors.bg);

    const grid = useMemo(() => {
        const minorStep = EDITOR_CONFIG.grid.minorStep;
        const majorStep = minorStep * EDITOR_CONFIG.grid.majorStepMultiplier;

        const minorStepScreen = minorStep * viewport.scale;
        const majorStepScreen = majorStep * viewport.scale;

        const offsetY = height / 2 * (1 - viewport.scale) + viewport.offsetY;
        return {
            minorX: getGridPositions(width, minorStepScreen, viewport.offsetX),
            majorX: getGridPositions(width, majorStepScreen, viewport.offsetX),
            minorY: getGridPositions(height, minorStepScreen, offsetY),
            majorY: getGridPositions(height, majorStepScreen, offsetY)
        };
    }, [width, height, viewport.scale, viewport.offsetX, viewport.offsetY]);

    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            className={s.container}
            xmlns="http://www.w3.org/2000/svg"
            style={{ background: rgbBG ? `rgba(${rgbBG.r}, ${rgbBG.g}, ${rgbBG.b}, 0.7)` : undefined }}
        >
            <g className={s.grid}>
                {/* Мелкая сетка */}
                <path
                    d={[
                        ...grid.minorX.map(x => `M ${x} 0 V ${height}`),
                        ...grid.minorY.map(y => `M 0 ${y} H ${width}`)
                    ].join(' ')}
                    fill="none"
                    stroke={theme.colors.stroke}
                    strokeWidth="0.5"
                    opacity="0.1"
                />

                {/* Крупная сетка */}
                <path
                    d={[
                        ...grid.majorX.map(x => `M ${x} 0 V ${height}`),
                        ...grid.majorY.map(y => `M 0 ${y} H ${width}`)
                    ].join(' ')}
                    fill="none"
                    stroke={theme.colors.stroke}
                    strokeWidth="1"
                    opacity="0.15"
                />
            </g>
        </svg>
    );
};