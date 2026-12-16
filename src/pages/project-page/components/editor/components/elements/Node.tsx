import React from 'react';

import { useModeModel } from '@hooks/useModeModel';
import { useTheme } from '@themes';

import { EDITOR_CONFIG } from '../../config';
import { useElementColor } from '../../hooks/useElementColor';
import { useSelectedOpacity } from '../../hooks/useSelectedOpacity';
import { ElementInteractionProps, ElementProps, LayoutNode } from '../../types';
import { getMaxBarHeight } from '../../utils/ranking';


export const NodeElement: React.FC<ElementProps<LayoutNode>> = ({ data, preview = false }) => {
    const model = useModeModel();
    const { theme } = useTheme();
    const color = useElementColor(data.id, preview);
    const opacity = useSelectedOpacity(data.id);

    const { numberOffset, numberW, numberH } = EDITOR_CONFIG.dimensions.node;
    const maxBarHeight = getMaxBarHeight(model);

    return (
        <g>
            <g>
                <rect
                    x={data.x1 - numberW / 2}
                    y={data.y - maxBarHeight / 2 - numberOffset - numberH}
                    width={numberW}
                    height={numberH}
                    stroke={color}
                    fill='none'
                />
                <text
                    x={data.x1}
                    y={data.y - maxBarHeight / 2 - numberOffset - numberH / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ fontSize: numberH - 8 }}
                    strokeWidth={0}
                    stroke={color}
                    fill={color}
                >
                    {data.number}
                </text>
            </g>
            <g
                style={{ '--rrf-fill-color': color } as React.CSSProperties}
                stroke={color}
                fill={theme.colors.bg}
                opacity={opacity}
                filter='url(#outline)'
            >
                <circle
                    cx={data.x1}
                    cy={data.y}
                    r={EDITOR_CONFIG.dimensions.node.radius}
                />
            </g>
        </g>
    )
}

export const NodeInteraction: React.FC<ElementInteractionProps<LayoutNode>> = ({
    data,
    onSelect,
    onHoverAction
}) => {
    const model = useModeModel();
    const { numberOffset, numberW, numberH } = EDITOR_CONFIG.dimensions.node;
    const maxBarHeight = getMaxBarHeight(model);

    return <g>
        <rect
            onClick={e => onSelect({ id: data.id, type: 'node', e })}
            onPointerEnter={() => onHoverAction({ id: data.id, type: 'node', action: 'enter' })}
            onPointerLeave={() => onHoverAction({ id: data.id, type: 'node', action: 'leave' })}
            x={data.x1 - numberW / 2}
            y={data.y - maxBarHeight / 2 - numberOffset - numberH}
            width={numberW}
            height={numberH}
            opacity={0}
        />
        <rect
            onClick={e => onSelect({ id: data.id, type: 'node', e })}
            onPointerEnter={() => onHoverAction({ id: data.id, type: 'node', action: 'enter' })}
            onPointerLeave={() => onHoverAction({ id: data.id, type: 'node', action: 'leave' })}
            x={data.x1 - EDITOR_CONFIG.dimensions.node.interactionSize / 2}
            y={data.y - EDITOR_CONFIG.dimensions.node.interactionSize / 2}
            width={EDITOR_CONFIG.dimensions.node.interactionSize}
            height={EDITOR_CONFIG.dimensions.node.interactionSize}
            opacity={0}
        />
    </g>
}