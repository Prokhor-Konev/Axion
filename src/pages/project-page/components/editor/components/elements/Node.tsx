import React from 'react';

import { EDITOR_CONFIG } from '../../config';
import { useElementColor } from '../../hooks/useElementColor';
import { useSelectedOpacity } from '../../hooks/useSelectedOpacity';
import { ElementInteractionProps, ElementProps, LayoutNode } from '../../types';


export const NodeElement: React.FC<ElementProps<LayoutNode>> = ({ data, preview = false }) => {
    const color = useElementColor(data.id, preview);
    const opacity = useSelectedOpacity(data.id);

    return (
        <g
            style={{ '--rrf-fill-color': color } as React.CSSProperties}
            stroke={color}
            fill={color}
            opacity={opacity}
            filter='url(#outline)'
        >
            <circle
                key={data.id}
                cx={data.x1}
                cy={data.y}
                r={EDITOR_CONFIG.dimensions.node.radius}
            />
        </g>
    )
}

export const NodeInteraction: React.FC<ElementInteractionProps<LayoutNode>> = ({
    data,
    onSelect,
    onHoverAction
}) => {
    return <rect
        onClick={e => onSelect({ id: data.id, type: 'node', e })}
        onPointerEnter={() => onHoverAction({ id: data.id, type: 'node', action: 'enter' })}
        onPointerLeave={() => onHoverAction({ id: data.id, type: 'node', action: 'leave' })}
        x={data.x1 - EDITOR_CONFIG.dimensions.node.interactionSize / 2}
        y={data.y - EDITOR_CONFIG.dimensions.node.interactionSize / 2}
        width={EDITOR_CONFIG.dimensions.node.interactionSize}
        height={EDITOR_CONFIG.dimensions.node.interactionSize}
        opacity={0}
    />
}