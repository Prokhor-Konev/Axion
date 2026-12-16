import React from 'react';

import { useTheme } from '@themes';

import { EDITOR_CONFIG } from '../../config';
import { useElementColor } from '../../hooks/useElementColor';
import { useSelectedOpacity } from '../../hooks/useSelectedOpacity';
import { ElementInteractionProps, ElementProps, LayoutForce } from '../../types';


const {
    fontSize,
    arrowHeadHalfHeight,
    arrowHeadLength,
    height,
    lineLength
} = EDITOR_CONFIG.dimensions.force;

export const ForceElement: React.FC<ElementProps<LayoutForce>> = ({ data, preview = false }) => {
    const { theme } = useTheme();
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
            <text
                x={data.x1 + direction * (lineLength + arrowHeadLength) / 2}
                y={data.y + -direction * (height / 2 + arrowHeadHalfHeight + fontSize)}
                textAnchor="middle"
                dominantBaseline="middle"
                style={{ fontSize }}
                strokeWidth={0}
                stroke={theme.colors.danger}
                fill={theme.colors.danger}
                opacity={preview ? 0.5 : 1}
            >
                {Math.abs(data.value) === 1 ? '' : Math.abs(data.value)}qL
            </text>
            <g
                transform={`translate(${data.x1} ${data.y})`}
                opacity={preview ? 0.5 : opacity}
            >
                <path d={`
                    M 0 ${-(height / 2)} 
                    L ${direction * lineLength} ${-(height / 2)}
                    L ${direction * lineLength} ${-(height / 2 + arrowHeadHalfHeight)}
                    L ${direction * lineLength + arrowHeadLength * direction} 0
                    L ${direction * lineLength} ${height / 2 + arrowHeadHalfHeight}
                    L ${direction * lineLength} ${height / 2}
                    L 0 ${height / 2}
                    L 0 ${-(height / 2)} Z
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
        x={data.x1 - (data.value < 0 ? lineLength + arrowHeadLength : 0)}
        y={data.y - (arrowHeadHalfHeight * 2 + height) / 2}
        width={lineLength + arrowHeadLength}
        height={arrowHeadHalfHeight * 2 + height}
        opacity={0}
    />
}