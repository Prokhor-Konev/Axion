import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useShallow } from 'zustand/shallow';

import { useEditorStore } from '@src/store/editor.store';

import { EDITOR_CONFIG } from '../../../config';
import { useLengthRanks } from '../../../hooks/useElementRanking';
import {
    EditorLayerProps, EditorTool, ElementInteractionHoverProps, ElementInteractionSelectProps
} from '../../../types';
import { getNearestAnchor } from '../../../utils/element-anchors';
import { getStructureLayout } from '../../../utils/structure-layout';
import { getViewportTransform } from '../../../utils/viewport';
import { BarInteraction } from '../../elements/Bar';
import { DistributedLoadInteraction } from '../../elements/DistributedLoad';
import { ForceInteraction } from '../../elements/Force';
import { NodeInteraction } from '../../elements/Node';
import { SupportInteraction } from '../../elements/Support';
import s from './styles.module.scss';


type InteractionLayerProps = EditorLayerProps & {
    onZoomAt: (screenX: number, factor: number) => void;
    onPan: (deltaX: number) => void;
};

type PanState = {
    pointerId: number;
    lastX: number;
};

export const InteractionLayer: React.FC<InteractionLayerProps> = ({ width, height, viewBox, viewport, onZoomAt, onPan }) => {
    const {
        activeTool,
        model,
        layoutAnchor,
        setLayoutAnchor,
        addBarAtNode,
        setSelectedElement,
        addElement,
        setHoveredElement,
        requestDelete,
        requestDivide
    } = useEditorStore(useShallow(s => ({ ...s })));

    const barLengths = useLengthRanks();

    const layout = useMemo(() => getStructureLayout(
        model, width, height, barLengths
    ), [model, width, height, barLengths]);

    const structureLayerRef = useRef<SVGGElement>(null);
    const panStateRef = useRef<PanState | null>(null);

    const transform = useMemo(
        () => getViewportTransform(viewport, height),
        [viewport, height]
    );

    const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
        // Если сейчас перемещаем рабочую область, не выполняем snapping.
        if (panStateRef.current?.pointerId === e.pointerId) {
            const deltaX = e.clientX - panStateRef.current.lastX;

            panStateRef.current.lastX = e.clientX;
            onPan(deltaX);

            return;
        }

        switch (activeTool) {
            case EditorTool.BAR: {
                const anchor = getNearestAnchor(
                    layout, structureLayerRef.current,
                    e.clientX, e.clientY,
                    'nodes', 'bar'
                );

                if (!anchor) return setLayoutAnchor(null);
                return setLayoutAnchor(anchor);
            }

            case EditorTool.SUPPORT: {
                const anchor = getNearestAnchor(
                    layout, structureLayerRef.current,
                    e.clientX, e.clientY,
                    'nodes', 'support'
                );

                if (!anchor) return setLayoutAnchor(null);
                return setLayoutAnchor(anchor);
            }

            case EditorTool.FORCE: {
                const anchor = getNearestAnchor(
                    layout, structureLayerRef.current,
                    e.clientX, e.clientY,
                    'nodes', 'force'
                );

                if (!anchor) return setLayoutAnchor(null);
                return setLayoutAnchor(anchor);
            }

            case EditorTool.DISTRIBUTED_LOAD: {
                const anchor = getNearestAnchor(
                    layout, structureLayerRef.current,
                    e.clientX, e.clientY,
                    'bars', 'distributedLoad'
                );

                if (!anchor) return setLayoutAnchor(null);
                return setLayoutAnchor(anchor);
            }

            default:
                return setLayoutAnchor(null);
        }
    };

    const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
        // Средняя кнопка — перемещение рабочей области.
        if (e.button === 1) {
            e.preventDefault();

            panStateRef.current = {
                pointerId: e.pointerId,
                lastX: e.clientX
            };

            e.currentTarget.setPointerCapture(e.pointerId);
            return;
        }

        // Остальные кнопки мыши не должны запускать инструменты.
        if (e.button !== 0) return;

        handlePointerClick();
    };

    const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
        if (panStateRef.current?.pointerId !== e.pointerId) return;

        panStateRef.current = null;

        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
    };

    const svgRef = useRef<SVGSVGElement>(null);

    const handleWheel = useCallback((e: WheelEvent) => {
        e.preventDefault();

        if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
            const delta = e.shiftKey && !e.deltaX
                ? e.deltaY
                : e.deltaX;

            onPan(-delta);
            return;
        }

        const factor = Math.exp(-e.deltaY * 0.002);

        onZoomAt(e.clientX, factor);
    }, [onPan, onZoomAt]);

    useEffect(() => {
        const svg = svgRef.current;

        if (!svg) return;

        svg.addEventListener('wheel', handleWheel, { passive: false });

        return () => {
            svg.removeEventListener('wheel', handleWheel);
        };
    }, [handleWheel]);

    const handleHoverAction = ({
        id,
        type,
        action
    }: ElementInteractionHoverProps) => {
        if (![EditorTool.SELECT, EditorTool.DELETE, EditorTool.DIVIDE].includes(activeTool)) {
            return setHoveredElement(null);
        }

        if (action === 'leave') return setHoveredElement(null);
        if (activeTool === EditorTool.DIVIDE && type !== 'bar') {
            return setHoveredElement(null);
        }

        setHoveredElement({ id, type });
    };

    const handlePointerClick = (
        interaction?: ElementInteractionSelectProps
    ) => {
        switch (activeTool) {
            case EditorTool.SELECT:
                if (!interaction) return setSelectedElement(null);
                return setSelectedElement({
                    id: interaction.id,
                    type: interaction.type
                });

            case EditorTool.BAR:
                if (layoutAnchor?.connectable !== 'bar' || !layoutAnchor.side) return;

                addBarAtNode(
                    layoutAnchor.id,
                    layoutAnchor.side,
                    EDITOR_CONFIG.defaults.bar
                );

                return setLayoutAnchor(null);

            case EditorTool.SUPPORT:
                if (layoutAnchor?.connectable !== 'support') return;

                addElement({
                    type: 'support',
                    params: { nodeId: layoutAnchor.id }
                });

                return setLayoutAnchor(null);

            case EditorTool.FORCE:
                if (layoutAnchor?.connectable !== 'force') return;

                addElement({
                    type: 'force',
                    params: {
                        nodeId: layoutAnchor.id,
                        value: layoutAnchor.side === 'right'
                            ? EDITOR_CONFIG.defaults.forceValue
                            : -EDITOR_CONFIG.defaults.forceValue
                    }
                });

                return setLayoutAnchor(null);

            case EditorTool.DISTRIBUTED_LOAD:
                if (layoutAnchor?.connectable !== 'distributedLoad') return;

                addElement({
                    type: 'distributedLoad',
                    params: {
                        barId: layoutAnchor.id,
                        value: layoutAnchor.side === 'right'
                            ? EDITOR_CONFIG.defaults.distributedLoadValue
                            : -EDITOR_CONFIG.defaults.distributedLoadValue
                    }
                });

                return setLayoutAnchor(null);

            case EditorTool.DIVIDE:
                if (interaction?.type !== 'bar') return;
                return requestDivide(interaction.id);

            case EditorTool.DELETE:
                if (!interaction) return;
                return requestDelete({
                    id: interaction.id,
                    type: interaction.type
                });
        }
    };

    return (
        <svg
            ref={svgRef}
            width={width}
            height={height}
            className={s.container}
            viewBox={viewBox}
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
            opacity={0}
            overflow="visible"
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
        >
            <g
                ref={structureLayerRef}
                transform={transform}
            >
                {layout.bars.map(b => (
                    <BarInteraction
                        key={b.id}
                        data={b}
                        onSelect={handlePointerClick}
                        onHoverAction={handleHoverAction}
                    />
                ))}

                {layout.supports.map(s => (
                    <SupportInteraction
                        key={s.id}
                        data={s}
                        onSelect={handlePointerClick}
                        onHoverAction={handleHoverAction}
                    />
                ))}

                {layout.distributedLoads.map(d => (
                    <DistributedLoadInteraction
                        key={d.id}
                        data={d}
                        onSelect={handlePointerClick}
                        onHoverAction={handleHoverAction}
                    />
                ))}

                {layout.forces.map(f => (
                    <ForceInteraction
                        key={f.id}
                        data={f}
                        onSelect={handlePointerClick}
                        onHoverAction={handleHoverAction}
                    />
                ))}

                {layout.nodes.map(n => (
                    <NodeInteraction
                        key={n.id}
                        data={n}
                        onSelect={handlePointerClick}
                        onHoverAction={handleHoverAction}
                    />
                ))}
            </g>
        </svg>
    );
};