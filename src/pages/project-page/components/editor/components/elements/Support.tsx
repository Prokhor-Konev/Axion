import React, { useMemo } from 'react';

import { useModeModel } from '@hooks/useModeModel';

import { EDITOR_CONFIG } from '../../config';
import { useElementColor } from '../../hooks/useElementColor';
import { useAreaRank } from '../../hooks/useElementRanking';
import { useSelectedOpacity } from '../../hooks/useSelectedOpacity';
import { ElementInteractionProps, ElementProps, LayoutSupport } from '../../types';


export const SupportElement: React.FC<ElementProps<LayoutSupport>> = ({ data, preview = false }) => {
    const bars = useModeModel().bars;
    const color = useElementColor(data.id, preview);
    const opacity = useSelectedOpacity(data.id);
    const { width, height, hatchStep } = EDITOR_CONFIG.dimensions.support;

    const maxArea = useMemo(() => {
        const areas = bars
            .filter(b => b.endNodeId === data.nodeId || b.startNodeId === data.nodeId)
            .map(b => b.area);
        return Math.max(0, ...areas);
    }, [bars, data.nodeId]);
    const offsetY = useAreaRank(maxArea) / 2;
    const nowOffset = maxArea !== 0 ? offsetY : 0;

    const hatchCount = Math.max(2, Math.floor(width / hatchStep));
    const step = width / hatchCount;

    return (
        <g
            style={{ '--rrf-fill-color': color } as React.CSSProperties}
            stroke={color}
            fill={color}
            filter='url(#outline)'
        >
            <g transform={`translate(${data.x1} ${data.y + nowOffset})`} opacity={preview ? 0.5 : opacity}>
                <path d={`M 0 4 L ${-width / 2 + 4} ${height - 4} H ${width / 2 - 4} Z`} />
                <path d={`M ${-width / 2} ${height - 3} H ${width / 2}`} />
                <path d={Array.from({ length: hatchCount }, (_, i) => {
                    const x = -width / 2 + step * (i + 0.5)
                    return `M ${x} ${height} L ${x - 3} ${height + 3}`
                }).join(' ')}
                />
            </g>
        </g>
    )
}

export const SupportInteraction: React.FC<ElementInteractionProps<LayoutSupport>> = ({
    data,
    onSelect,
    onHoverAction
}) => {
    const bars = useModeModel().bars;

    const maxArea = useMemo(() => {
        const areas = bars
            .filter(b => b.endNodeId === data.nodeId || b.startNodeId === data.nodeId)
            .map(b => b.area);
        return Math.max(0, ...areas);
    }, [bars, data.nodeId]);
    const offsetY = useAreaRank(maxArea) / 2;
    const nowOffset = maxArea !== 0 ? offsetY : 0;

    return <rect
        onClick={e => onSelect({ id: data.id, type: 'support', e })}
        onPointerEnter={() => onHoverAction({ id: data.id, type: 'support', action: 'enter' })}
        onPointerLeave={() => onHoverAction({ id: data.id, type: 'support', action: 'leave' })}
        x={data.x1 - EDITOR_CONFIG.dimensions.support.interactionSize / 2}
        y={data.y + nowOffset}
        width={EDITOR_CONFIG.dimensions.support.interactionSize}
        height={EDITOR_CONFIG.dimensions.support.interactionSize}
        opacity={0}
    />
}