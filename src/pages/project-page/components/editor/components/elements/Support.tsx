import React, { useMemo } from 'react';
import { useShallow } from 'zustand/shallow';

import { useEditorStore } from '@src/store/editor.store';

import { useElementColor } from '../../hooks/useElementColor';
import { useAreaRank } from '../../hooks/useElementRanking';
import { useSelectedOpacity } from '../../hooks/useSelectedOpacity';
import { ElementInteractionProps, ElementProps, LayoutSupport } from '../../types';


export const SupportElement: React.FC<ElementProps<LayoutSupport>> = ({ data, preview = false }) => {
    const { model } = useEditorStore(useShallow(s => ({ ...s })));
    const color = useElementColor(data.id, preview);
    const opacity = useSelectedOpacity(data.id);

    const maxArea = useMemo(() => {
        const areas = model.bars
            .filter(b => b.endNodeId === data.nodeId || b.startNodeId === data.nodeId)
            .map(b => b.area);
        return Math.max(0, ...areas);
    }, [model.bars, data.nodeId]);
    const offsetY = useAreaRank(maxArea) / 2;

    return (
        <g
            style={{ '--rrf-fill-color': color } as React.CSSProperties}
            stroke={color}
            fill={color}
            filter='url(#outline)'
        >
            <g transform={`translate(${data.x1} ${data.y + offsetY})`} opacity={preview ? 0.5 : opacity}>
                <path d="M 0 4 L -12 22 H 12 Z" />
                <path d="M -15 25 H 15" />
                <path d="M -12 29 L -15 32 M -4 29 L -7 32 M 4 29 L 1 32 M 12 29 L 9 32" />
            </g>
        </g>
    )
}

export const SupportInteraction: React.FC<ElementInteractionProps<LayoutSupport>> = ({
    data,
    onSelect,
    onHoverAction
}) => {
    const { model } = useEditorStore(useShallow(s => ({ ...s })));

    const maxArea = useMemo(() => {
        const areas = model.bars
            .filter(b => b.endNodeId === data.nodeId || b.startNodeId === data.nodeId)
            .map(b => b.area);
        return Math.max(0, ...areas);
    }, [model.bars, data.nodeId]);
    const offsetY = useAreaRank(maxArea) / 2;

    return <rect
        onClick={e => onSelect({ id: data.id, type: 'support', e })}
        onPointerEnter={() => onHoverAction({ id: data.id, type: 'support', action: 'enter' })}
        onPointerLeave={() => onHoverAction({ id: data.id, type: 'support', action: 'leave' })}
        x={data.x1 - 16}
        y={data.y + offsetY}
        width={32}
        height={32}
        opacity={0}
    />
}