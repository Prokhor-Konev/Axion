import React from 'react';

import { useElementColor } from '../../hooks/useElementColor';
import { useAreaRank } from '../../hooks/useElementRanking';
import { useSelectedOpacity } from '../../hooks/useSelectedOpacity';
import { ElementInteractionProps, ElementProps, LayoutBar } from '../../types';


export const BarElement: React.FC<ElementProps<LayoutBar>> = ({ data, preview = false }) => {
    const height = useAreaRank(data.area);

    const color = useElementColor(data.id, preview);
    const opacity = useSelectedOpacity(data.id);

    return (
        <g
            style={{ '--rrf-fill-color': color } as React.CSSProperties}
            stroke={color}
            fill={color}
            filter='url(#outline)'
        >
            <rect
                x={data.x1}
                y={data.y - height / 2}
                width={data.x2 - data.x1}
                height={height}
                opacity={preview ? 0.5 : opacity}
            />
        </g>
    )
}

export const BarInteraction: React.FC<ElementInteractionProps<LayoutBar>> = ({
    data,
    onSelect,
    onHoverAction
}) => {
    const height = useAreaRank(data.area);

    return (
        <rect
            onClick={e => onSelect({ id: data.id, type: 'bar', e })}
            onPointerEnter={() => onHoverAction({ id: data.id, type: 'bar', action: 'enter' })}
            onPointerLeave={() => onHoverAction({ id: data.id, type: 'bar', action: 'leave' })}
            x={data.x1}
            y={data.y - height / 2}
            width={data.x2 - data.x1}
            height={height}
            opacity={0}
        />
    )
}