import React, { useMemo } from 'react';
import { useShallow } from 'zustand/shallow';

import { useModeModel } from '@hooks/useModeModel';
import { EditorMode, EditorTool, useEditorToolbarStore } from '@store/editor-toolbar.store';
import { useTheme } from '@themes';

import { EDITOR_CONFIG } from '../../config';
import { useElementColor } from '../../hooks/useElementColor';
import { useAreaRank } from '../../hooks/useElementRanking';
import { useSelectedOpacity } from '../../hooks/useSelectedOpacity';
import { ElementInteractionProps, ElementProps, LayoutBar } from '../../types';
import { getMaxBarHeight } from '../../utils/ranking';
import { AdaptiveText } from './AdaptiveText';


export const BarElement: React.FC<ElementProps<LayoutBar>> = ({ data, preview = false }) => {
    const { theme } = useTheme();
    const height = useAreaRank(data.area);
    const color = useElementColor(data.id, preview);
    const opacity = useSelectedOpacity(data.id);

    const mode = useEditorToolbarStore(useShallow(s => s.mode));
    const model = useModeModel();
    const maxHeight = useMemo(() => getMaxBarHeight(model), [model.bars]);
    const { lengthOffset, arrowSize } = EDITOR_CONFIG.dimensions.bar;
    const lengthY = useMemo(() => data.y + maxHeight / 2 + lengthOffset, [maxHeight]);
    return (
        <g>
            {mode !== EditorMode.RESULTS && !preview
                ? <g filter='url(#outline)'>
                    {data.number === 1
                        ? <path
                            d={`M ${data.x1} ${data.y} L ${data.x1} ${lengthY + arrowSize}`}
                            stroke={theme.colors['gray-1']}
                            strokeWidth={1}
                            fill='none'
                        />
                        : null
                    }
                    <path
                        d={`M ${data.x2} ${data.y} L ${data.x2} ${lengthY + arrowSize}`}
                        stroke={theme.colors['gray-1']}
                        strokeWidth={1}
                        fill='none'
                    />
                </g>
                : null
            }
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
        </g>
    )
}

export const BarLabels: React.FC<ElementProps<LayoutBar>> = ({ data, preview = false }) => {
    const { theme } = useTheme();
    const model = useModeModel();
    const color = useElementColor(data.id, preview);
    const { numberOffset, numberRadius, lengthOffset, arrowSize, fontSize } = EDITOR_CONFIG.dimensions.bar;
    const maxHeight = useMemo(() => getMaxBarHeight(model), [model.bars]);

    const numberY = useMemo(() => data.y - maxHeight / 2 - numberOffset, [maxHeight]);
    const lengthY = useMemo(() => data.y + maxHeight / 2 + lengthOffset, [maxHeight]);

    return (
        <g>
            {/* Number */}
            {!preview
                ? <g filter='url(#outline)'>
                    <circle
                        cx={(data.x2 + data.x1) / 2}
                        cy={numberY}
                        r={numberRadius}
                        fill='none'
                        stroke={color}
                    />
                    <text
                        x={(data.x2 + data.x1) / 2}
                        y={numberY}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        style={{ fontSize: numberRadius * 2 - 8 }}
                        strokeWidth={0}
                        stroke={color}
                        fill={color}
                    >
                        {data.number}
                    </text>
                </g>
                : null
            }
            {/* Length */}
            <g>
                <path
                    d={`
                        M ${data.x1 + arrowSize / 2} ${lengthY}
                        L ${data.x1 + arrowSize * 3 / 2} ${lengthY - arrowSize / 2}
                        M ${data.x1 + arrowSize / 2} ${lengthY}
                        L ${data.x1 + arrowSize * 3 / 2} ${lengthY + arrowSize / 2}
                        M ${data.x1 + arrowSize / 2} ${lengthY}
                        L ${data.x2 - arrowSize / 2} ${lengthY}
                        L ${data.x2 - arrowSize * 3 / 2} ${lengthY - arrowSize / 2}
                        M ${data.x2 - arrowSize / 2} ${lengthY}
                        L ${data.x2 - arrowSize * 3 / 2} ${lengthY + arrowSize / 2}
                        `}
                    stroke={theme.colors['gray-1']}
                    strokeWidth={1}
                    fill='none'
                    filter='url(#outline)'
                />
                <AdaptiveText
                    x={(data.x2 + data.x1) / 2}
                    y={lengthY - fontSize / 2 - 2}
                    fontSize={fontSize}
                    maxWidth={data.x2 - data.x1}
                    text={`${data.length === 1 ? '' : data.length}L`}
                />
            </g>
            {/* Elastic */}
            <AdaptiveText
                x={(data.x2 + data.x1) / 2}
                y={numberY + numberRadius + fontSize + 4}
                fontSize={fontSize}
                maxWidth={data.x2 - data.x1}
                text={`${data.elastic === 1 ? '' : data.elastic}E`}
            />
            {/* Area */}
            <AdaptiveText
                x={(data.x2 + data.x1) / 2}
                y={numberY + numberRadius + fontSize * 2 + 6}
                fontSize={fontSize}
                maxWidth={data.x2 - data.x1}
                text={`${data.area === 1 ? '' : data.area}A`}
            />
        </g>
    )
}

export const BarInteraction: React.FC<ElementInteractionProps<LayoutBar>> = ({
    data,
    onSelect,
    onHoverAction
}) => {
    const tool = useEditorToolbarStore(useShallow(s => s.activeTool));
    const height = useAreaRank(data.area);
    const model = useModeModel();
    const { numberOffset, numberRadius } = EDITOR_CONFIG.dimensions.bar;
    const maxHeight = useMemo(() => getMaxBarHeight(model), [model.bars]);

    return (
        <g style={{
            cursor: [
                EditorTool.SELECT,
                EditorTool.DELETE,
                EditorTool.DIVIDE
            ].includes(tool) ? 'pointer' : 'default'
        }}>
            <rect
                onClick={e => onSelect({ id: data.id, type: 'bar', e })}
                onPointerEnter={() => onHoverAction({ id: data.id, type: 'bar', action: 'enter' })}
                onPointerLeave={() => onHoverAction({ id: data.id, type: 'bar', action: 'leave' })}
                x={(data.x1 + data.x2) / 2 - numberRadius}
                y={data.y - maxHeight / 2 - numberOffset - numberRadius}
                width={numberRadius * 2}
                height={numberRadius * 2}
                opacity={0}
            />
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
        </g>
    )
}