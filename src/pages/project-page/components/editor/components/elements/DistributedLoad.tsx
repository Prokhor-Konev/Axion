import React, { useMemo } from 'react';
import { useShallow } from 'zustand/shallow';

import { useEditorStore } from '@src/store/editor.store';

import { useElementColor } from '../../hooks/useElementColor';
import { useAreaRank } from '../../hooks/useElementRanking';
import { useSelectedOpacity } from '../../hooks/useSelectedOpacity';
import { ElementInteractionProps, ElementProps, LayoutDistributedLoad } from '../../types';


const ARROW_LENGTH = 20;
const LINE_LENGTH = 10;
const ARROW_HEAD_LENGTH = 10;
const HEIGHT = 2;
const ARROW_HEAD_HALF_HEIGHT = 6;
const BAR_GAP = 0;
const NODE_OFFSET = 4;

export const DistributedLoadElement: React.FC<ElementProps<LayoutDistributedLoad>> = ({ data, preview = false }) => {
    const { model } = useEditorStore(useShallow(s => ({ ...s })));
    const color = useElementColor(data.id, preview, { base: 'distributed', hover: 'gray-1', preview: 'distributed' });
    const opacity = useSelectedOpacity(data.id);
    
    const barArea = model.bars.find(b => b.id === data.barId)?.area ?? 0;
    const offsetY = barArea > 0
        ? useAreaRank(barArea) / 2 + BAR_GAP + ARROW_HEAD_HALF_HEIGHT * 2 + HEIGHT
        : 0;

    const direction = data.value >= 0 ? 1 : -1;
    const { x1, x2 } = { x1: data.x1 + NODE_OFFSET, x2: data.x2 - NODE_OFFSET };
    const arrows = useMemo(() => {
        const length = x2 - x1;
        const count = Math.max(1, Math.floor(length / ARROW_LENGTH));
        const arrowLength = Math.min(ARROW_LENGTH, length);

        return Array.from({ length: count }, (_, i) => {
            const start = x1 + (length / count) * (i + 0.5) - arrowLength / 2;
            return direction > 0
                ? start
                : start + arrowLength;
        })
    }, [data]);

    return (
        <g
            style={{ '--rrf-fill-color': color } as React.CSSProperties}
            stroke={color}
            fill={color}
            opacity={preview ? 0.5 : opacity}
            filter="url(#outline)"
        >
            <path
                style={{ '--rrf-fill-color': 'var(--gray-1)' } as React.CSSProperties}
                stroke={'var(--gray-1)'}
                fill={'var(--gray-1)'}
                strokeWidth={1}
                d={`M ${x1} ${data.y} L ${x1} ${data.y - offsetY}`}
            />
            <path
                style={{ '--rrf-fill-color': 'var(--gray-1)' } as React.CSSProperties}
                stroke={'var(--gray-1)'}
                fill={'var(--gray-1)'}
                strokeWidth={1}
                d={`M ${x2} ${data.y} L ${x2} ${data.y - offsetY}`}
            />
            {arrows.map((x, i) => (
                <g key={i} transform={`translate(${x} ${data.y - offsetY})`}>
                    <path d={`
                        M 0 ${-(HEIGHT / 2)}
                        L ${direction * LINE_LENGTH} ${-(HEIGHT / 2)}
                        L ${direction * LINE_LENGTH} ${-(HEIGHT / 2 + ARROW_HEAD_HALF_HEIGHT)}
                        L ${direction * ARROW_HEAD_LENGTH + LINE_LENGTH * direction} 0
                        L ${direction * LINE_LENGTH} ${HEIGHT / 2 + ARROW_HEAD_HALF_HEIGHT}
                        L ${direction * LINE_LENGTH} ${HEIGHT / 2}
                        L 0 ${HEIGHT / 2}
                        Z
                    `} />
                </g>
            ))}
        </g>
    );
};

export const DistributedLoadInteraction: React.FC<ElementInteractionProps<LayoutDistributedLoad>> = ({
    data,
    onSelect,
    onHoverAction
}) => {
    const { model } = useEditorStore(useShallow(s => ({ ...s })));

    const barArea = model.bars.find(b => b.id === data.barId)?.area ?? 0;
    const offsetY = barArea > 0
        ? useAreaRank(barArea) / 2 + BAR_GAP + ARROW_HEAD_HALF_HEIGHT * 2 + HEIGHT
        : 0;

    return <rect
        onClick={e => onSelect({ id: data.id, type: 'distributedLoad', e })}
        onPointerEnter={() => onHoverAction({ id: data.id, type: 'distributedLoad', action: 'enter' })}
        onPointerLeave={() => onHoverAction({ id: data.id, type: 'distributedLoad', action: 'leave' })}
        x={data.x1 + NODE_OFFSET}
        y={data.y - (ARROW_HEAD_HALF_HEIGHT * 2 + HEIGHT) / 2 - offsetY}
        width={data.x2 - data.x1 - NODE_OFFSET * 2}
        height={ARROW_HEAD_HALF_HEIGHT * 2 + HEIGHT}
        opacity={0}
    />
}