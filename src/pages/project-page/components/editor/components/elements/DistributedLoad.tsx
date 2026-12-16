import React, { useMemo } from 'react';

import { useModeModel } from '@hooks/useModeModel';
import { useTheme } from '@themes';

import { EDITOR_CONFIG } from '../../config';
import { useElementColor } from '../../hooks/useElementColor';
import { useSelectedOpacity } from '../../hooks/useSelectedOpacity';
import { ElementInteractionProps, ElementProps, LayoutDistributedLoad } from '../../types';
import { getMaxBarHeight } from '../../utils/ranking';
import { AdaptiveText } from './AdaptiveText';


const {
    arrowHeadHalfHeight,
    arrowHeadLength,
    arrowLength,
    fontSize,
    valueOffset,
    height,
    lineLength,
    nodeOffset
} = EDITOR_CONFIG.dimensions.distributedLoad;

export const DistributedLoadElement: React.FC<ElementProps<LayoutDistributedLoad>> = ({ data, preview = false }) => {
    const { theme } = useTheme();
    const model = useModeModel();
    const color = useElementColor(data.id, preview, { base: 'distributed', hover: 'gray-1', preview: 'distributed' });
    const opacity = useSelectedOpacity(data.id);

    const direction = data.value >= 0 ? 1 : -1;
    const { x1, x2 } = { x1: data.x1 + nodeOffset, x2: data.x2 - nodeOffset };

    const arrows = useMemo(() => {
        const length = x2 - x1;
        const count = Math.max(1, Math.floor(length / arrowLength));
        const aLength = Math.min(arrowLength, length);

        return Array.from({ length: count }, (_, i) => {
            const start = x1 + (length / count) * (i + 0.5) - aLength / 2;
            return direction > 0
                ? start
                : start + aLength;
        })
    }, [data]);
    const maxBarHeight = useMemo(() => getMaxBarHeight(model), [model]);

    return (
        <g>
            <g
                style={{ '--rrf-fill-color': color } as React.CSSProperties}
                stroke={color}
                fill={color}
                opacity={preview ? 0.5 : opacity}
                filter="url(#outline)"
            >
                {arrows.map((x, i) => (
                    <g key={i} transform={`translate(${x} ${data.y})`}>
                        <path d={`
                        M 0 ${-(height / 2)}
                        L ${direction * lineLength} ${-(height / 2)}
                        L ${direction * lineLength} ${-(height / 2 + arrowHeadHalfHeight)}
                        L ${direction * arrowHeadLength + lineLength * direction} 0
                        L ${direction * lineLength} ${height / 2 + arrowHeadHalfHeight}
                        L ${direction * lineLength} ${height / 2}
                        L 0 ${height / 2}
                        Z
                    `} />
                    </g>
                ))}
            </g>
            {!preview
                ? <g>
                    <g filter='url(#outline)'>
                        <path
                            d={`
                            M ${(x2 + x1) / 2 - maxBarHeight / 4} ${data.y - height}
                            L ${(x2 + x1) / 2} ${data.y - height - maxBarHeight / 2 - valueOffset + fontSize / 2}
                        `}
                            stroke={theme.colors['gray-1']}
                            fill={'none'}
                        />
                        <circle
                            cx={(x2 + x1) / 2 - maxBarHeight / 4}
                            cy={data.y - height}
                            r={2}
                            stroke={theme.colors['gray-1']}
                            fill={theme.colors['gray-1']}
                        />
                    </g>
                    <AdaptiveText
                        x={(data.x2 + data.x1) / 2}
                        y={data.y - height - maxBarHeight / 2 - valueOffset}
                        fontSize={fontSize}
                        color='distributed'
                        maxWidth={data.x2 - data.x1}
                        text={`${Math.abs(data.value) === 1 ? '' : Math.abs(data.value)}q`}
                    />
                </g>
                : null
            }
        </g>
    );
};

export const DistributedLoadInteraction: React.FC<ElementInteractionProps<LayoutDistributedLoad>> = ({
    data,
    onSelect,
    onHoverAction
}) => {
    return <rect
        onClick={e => onSelect({ id: data.id, type: 'distributedLoad', e })}
        onPointerEnter={() => onHoverAction({ id: data.id, type: 'distributedLoad', action: 'enter' })}
        onPointerLeave={() => onHoverAction({ id: data.id, type: 'distributedLoad', action: 'leave' })}
        x={data.x1 + nodeOffset}
        y={data.y - (arrowHeadHalfHeight * 2 + height) / 2}
        width={data.x2 - data.x1 - nodeOffset * 2}
        height={arrowHeadHalfHeight * 2 + height}
        opacity={0}
    />
}