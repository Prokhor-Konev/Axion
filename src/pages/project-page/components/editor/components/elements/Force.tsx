import React from 'react';

import { useElementColor } from '../../hooks/useElementColor';
import { useSelectedOpacity } from '../../hooks/useSelectedOpacity';
import { ElementInteractionProps, ElementProps, LayoutForce } from '../../types';


const LINE_LENGTH = 24;
const ARROW_HEAD_LENGTH = 16;
const HEIGHT = 4;
const ARROW_HEAD_HALF_HEIGHT = 8;

export const ForceElement: React.FC<ElementProps<LayoutForce>> = ({ data, preview = false }) => {
    const color = useElementColor(data.id, preview, { base: 'danger', hover: 'gray-1', preview: 'danger' });
    const direction = data.value >= 0 ? 1 : -1;
    const opacity = useSelectedOpacity(data.id);

    return (
        <g
            style={{ '--rrf-fill-color': color } as React.CSSProperties}
            stroke={color}
            fill={color}
            filter='url(#outline)'
        >
            <g
                transform={`translate(${data.x1} ${data.y})`}
                opacity={preview ? 0.5 : opacity}
            >
                <path d={`
                    M 0 ${-(HEIGHT / 2)} 
                    L ${direction * LINE_LENGTH} ${-(HEIGHT / 2)}
                    L ${direction * LINE_LENGTH} ${-(HEIGHT / 2 + ARROW_HEAD_HALF_HEIGHT)}
                    L ${direction * LINE_LENGTH + ARROW_HEAD_LENGTH * direction} 0
                    L ${direction * LINE_LENGTH} ${HEIGHT / 2 + ARROW_HEAD_HALF_HEIGHT}
                    L ${direction * LINE_LENGTH} ${HEIGHT / 2}
                    L 0 ${HEIGHT / 2}
                    L 0 ${-(HEIGHT / 2)} Z
                `} />
            </g>
        </g>
    )
}

export const ForceInteraction: React.FC<ElementInteractionProps<LayoutForce>> = ({
    data,
    onSelect,
    onHoverAction
}) => {
    return <rect
        onClick={e => onSelect({ id: data.id, type: 'force', e })}
        onPointerEnter={() => onHoverAction({ id: data.id, type: 'force', action: 'enter' })}
        onPointerLeave={() => onHoverAction({ id: data.id, type: 'force', action: 'leave' })}
        x={data.x1 - (data.value < 0 ? LINE_LENGTH + ARROW_HEAD_LENGTH : 0)}
        y={data.y - (ARROW_HEAD_HALF_HEIGHT * 2 + HEIGHT) / 2}
        width={LINE_LENGTH + ARROW_HEAD_LENGTH}
        height={ARROW_HEAD_HALF_HEIGHT * 2 + HEIGHT}
        opacity={0}
    />
}