import { motion } from 'motion/react';
import React, { useMemo } from 'react';
import { useShallow } from 'zustand/shallow';

import { formatNumber } from '@src/utils/number';
import { DiagrammType, useEditorResultsStore } from '@store/editor-results.store';
import { EditorTool, useEditorToolbarStore } from '@store/editor-toolbar.store';
import { useTheme } from '@themes';

import { EDITOR_CONFIG } from '../../config';
import { DiagrammBarData, DiagrammInteractionProps, Polynomials } from '../../types';
import { getDiagrammHatchPoints, getDiagrammPath } from '../../utils/diagramms';
import { AdaptiveText } from './AdaptiveText';


type Props = {
    type: DiagrammType;
    bars: DiagrammBarData[];
    zeroY: number;
    scaleY: number;
    polynomials: Polynomials;
}

const TYPE_LABELS = {
    [DiagrammType.NX]: 'Nₓ, qL',
    [DiagrammType.SIGMA_X]: 'σₓ, qL/A',
    [DiagrammType.UX]: 'uₓ, qL²/EA'
}

const { zeroLineOffset, fontSize, valueOffset, inValueOffest } = EDITOR_CONFIG.diagramms;

export const DiagrammElement: React.FC<Props> = ({ type, bars, zeroY, scaleY }) => {
    const { results, hovered, selected } = useEditorResultsStore(useShallow(s => ({
        results: s.results,
        hovered: s.hoveredDiagramm,
        selected: s.selectedDiagramm
    })));
    const { theme } = useTheme();

    const [x1, x2] = useMemo(() => [
        Math.min(...bars.map(b => b.x1)),
        Math.max(...bars.map(b => b.x2))
    ], [bars])

    const storke = useMemo(() => {
        if (hovered === type && selected !== type) return theme.colors['gray-1'];
        return theme.colors[type];
    }, [hovered, selected, theme.colors, type])

    return (
        <g>
            <AdaptiveText
                x={x1 - zeroLineOffset - fontSize / 2}
                y={zeroY}
                anchor='end'
                fontSize={fontSize}
                maxWidth={1000}
                text={TYPE_LABELS[type]}
            />
            <path
                d={`M ${x1 - zeroLineOffset} ${zeroY} L ${x2 + zeroLineOffset} ${zeroY}`}
            />
            {bars.map((b, i) => {
                const polynomial = results?.bars.find(bar => bar.barId === b.barId)?.[type];
                if (!polynomial) return null;
                let hatchPoints = getDiagrammHatchPoints(polynomial, b.barLength, b.x2 - b.x1, scaleY);
                const startHatch = hatchPoints[0];
                const lastHatch = hatchPoints.at(-1);
                hatchPoints = hatchPoints.slice(1, -1);
                const [startPoint, endPoint] = [b.points[0], b.points.at(-1)];
                if (!startHatch || !lastHatch || !startPoint || !endPoint) return null;
                const { x: spx, y: spy } = { ...startPoint, y: startPoint.y * EDITOR_CONFIG.diagramms.baseHeight * scaleY };
                const { x: epx, y: epy } = { ...endPoint, y: endPoint.y * EDITOR_CONFIG.diagramms.baseHeight * scaleY };
                const ss = Math.sign(spy)
                const es = Math.sign(epy)
                return (
                    <React.Fragment key={i}>
                        <g>
                            <motion.path
                                d={getDiagrammPath(b.points, scaleY)}
                                fill='none'
                                transform={`translate(${b.x1} ${zeroY})`}
                                stroke={storke}
                                strokeWidth={3}
                                strokeDasharray={selected === type ? '20 20' : 'none'}
                                initial={{ strokeDashoffset: 0, strokeWidth: 3 }}
                                animate={{
                                    strokeDashoffset: selected === type ? -40 : 0,
                                    strokeWidth: selected === type ? [3, 5, 3] : 1
                                }}
                                transition={{
                                    strokeDashoffset: selected === type
                                        ? { repeat: Infinity, duration: 0.3, ease: 'linear' }
                                        : { duration: 0.5 },
                                    strokeWidth: selected === type
                                        ? { repeat: Infinity, duration: 0.8, ease: 'easeInOut' }
                                        : { duration: 0.2 }
                                }}
                            />
                            {/* Hatching */}
                            <g
                                stroke={storke}
                                transform={`translate(${b.x1} ${zeroY})`}
                            >
                                <path
                                    d={hatchPoints.map(p => `M ${p.x} 0 L${p.x} ${p.y}`).join(' ')}
                                    strokeWidth={1}
                                    fill='none'
                                />
                                <motion.path
                                    d={`
                                    M ${startHatch.x} 0 L ${startHatch.x} ${startHatch.y}
                                    M ${lastHatch.x} 0 L ${lastHatch.x} ${lastHatch.y}
                                `}
                                    strokeWidth={1}
                                    fill='none'
                                />
                            </g>
                        </g>
                        {/* Values */}
                        <g transform={`translate(${b.x1} ${zeroY})`}>
                            <path
                                filter='url(#outline)'
                                d={`
                                M ${spx + 4} ${Math.abs(spy) < inValueOffest ? spy : spy - ss * inValueOffest} 
                                L ${spx + inValueOffest + 4} ${spy + (ss || es) * valueOffset}
                                M ${epx - 4} ${Math.abs(epy) < inValueOffest ? epy : epy - es * inValueOffest} 
                                L ${epx - inValueOffest - 4} ${epy + (es || ss) * valueOffset}
                            `}
                                stroke={theme.colors['gray-1']}
                                fill='none'
                            />
                            <AdaptiveText
                                text={formatNumber(Math.abs(startPoint.y))}
                                x={spx + inValueOffest + 4}
                                y={spy + (ss || es) * (valueOffset + fontSize / 2)}
                                fontSize={fontSize}
                                maxWidth={(epx - spx) * 0.75}
                                anchor='start'
                                color={type}
                            />
                            <AdaptiveText
                                text={formatNumber(Math.abs(endPoint.y))}
                                x={epx - inValueOffest - 4}
                                y={epy + (es || ss) * (valueOffset + fontSize / 2)}
                                fontSize={fontSize}
                                maxWidth={(epx - spx) * 0.75}
                                anchor='end'
                                color={type}
                            />
                        </g>
                    </React.Fragment>
                )
            })}
        </g>
    )
}

export const DiagrammInteraction: React.FC<DiagrammInteractionProps & Props> = ({
    type, bars, scaleY, zeroY, onHoverAction, onSelect
}) => {
    const tool = useEditorToolbarStore(s => s.activeTool);

    return (
        <g
            style={{ cursor: tool === EditorTool.SELECT ? 'pointer' : 'default' }}
            onClick={e => onSelect({ type, e })}
            onPointerEnter={() => onHoverAction({ type, action: 'enter' })}
            onPointerLeave={() => onHoverAction({ type, action: 'leave' })}
        >
            {bars.map(bar => {
                const curvePath = getDiagrammPath(bar.points, scaleY);
                const areaPath = `${curvePath} L ${bar.x2 - bar.x1} 0 L 0 0 Z`;

                return (
                    <g
                        key={bar.barId}
                        transform={`translate(${bar.x1} ${zeroY})`}
                    >
                        <path
                            d={areaPath}
                            fill="transparent"
                            pointerEvents="fill"
                        />
                        <path
                            d={curvePath}
                            fill="none"
                            stroke="transparent"
                            strokeWidth={10}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            pointerEvents="stroke"
                        />
                    </g>
                );
            })}
        </g>
    );
}