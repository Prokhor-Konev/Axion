import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useShallow } from 'zustand/shallow';

import { useModeModel } from '@hooks/useModeModel';
import { useEditorStore } from '@src/store/editor.store';
import { useEditorResultsStore } from '@store/editor-results.store';
import { EditorTool, useEditorToolbarStore } from '@store/editor-toolbar.store';
import { useEditorViewportStore } from '@store/editor-viewport.store';

import { EDITOR_CONFIG } from '../../../config';
import { useLengthRanks } from '../../../hooks/useElementRanking';
import {
    DiagrammInteractionHoverProps, DiagrammInteractionSelectProps, EditorLayerProps,
    ElementInteractionHoverProps, ElementInteractionSelectProps
} from '../../../types';
import { getNearestAnchor } from '../../../utils/element-anchors';
import { getStructureLayout } from '../../../utils/structure-layout';
import { getViewportTransform } from '../../../utils/viewport';
import { BarInteraction } from '../../elements/Bar';
import { DistributedLoadInteraction } from '../../elements/DistributedLoad';
import { ForceInteraction } from '../../elements/Force';
import { NodeInteraction } from '../../elements/Node';
import { SupportInteraction } from '../../elements/Support';
import { DiagrammInteractionLayer } from '../diagramms-layer';
import s from './styles.module.scss';


type PanState = {
    pointerId: number;
    lastX: number;
    lastY: number;
};

export const InteractionLayer: React.FC<EditorLayerProps> = ({ width, height, viewBox }) => {
    const {
        layoutAnchor,
        setLayoutAnchor,
        addBarAtNode,
        setSelectedElement,
        addElement,
        setHoveredElement,
        requestDelete,
        requestDivide
    } = useEditorStore(useShallow(s => ({ ...s })));

    const model = useModeModel();
    const activeTool = useEditorToolbarStore(useShallow(s => s.activeTool));
    const barLengths = useLengthRanks();

    const { setHoveredDiagramm, setSelectedDiagramm, setScale, resetScale } = useEditorResultsStore(useShallow(s => ({ ...s })));

    const layout = useMemo(() => getStructureLayout(
        model, width, height, barLengths
    ), [model, width, height, barLengths]);

    const svgRef = useRef<SVGSVGElement>(null);
    const structureLayerRef = useRef<SVGGElement>(null);
    const panStateRef = useRef<PanState | null>(null);

    const { viewport, pan, zoomAt } = useEditorViewportStore(useShallow(s => ({ ...s })));
    const transform = useMemo(() => getViewportTransform(viewport, height), [viewport, height]);

    const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
        if (panStateRef.current?.pointerId === e.pointerId) {
            const deltaX = e.clientX - panStateRef.current.lastX;
            const deltaY = e.clientY - panStateRef.current.lastY;
            panStateRef.current.lastX = e.clientX;
            panStateRef.current.lastY = e.clientY;
            return pan(deltaX, deltaY);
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
        if (e.button === 1) {
            e.preventDefault();
            panStateRef.current = { pointerId: e.pointerId, lastX: e.clientX, lastY: e.clientY };
            return e.currentTarget.setPointerCapture(e.pointerId);
        }
        if (e.button !== 0) return;
        handlePointerClick();
        handleDiagrammClick();
    };

    const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
        if (panStateRef.current?.pointerId !== e.pointerId) return;
        panStateRef.current = null;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
    };

    const handleWheel = useCallback((e: WheelEvent) => {
        e.preventDefault();

        if (e.ctrlKey) {
            const rect = svgRef.current?.getBoundingClientRect();
            if (!rect) return;

            const factor = Math.exp(-e.deltaY * 0.002);

            return zoomAt(e.clientX - rect.left, e.clientY - rect.top, factor);
        }

        if (e.shiftKey) return pan(-e.deltaY, 0);

        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return pan(-e.deltaX, 0);

        return pan(0, -e.deltaY);
    }, [pan, zoomAt]);

    useEffect(() => {
        if (!svgRef.current) return;
        svgRef.current.addEventListener('wheel', handleWheel, { passive: false });
        return () => svgRef.current?.removeEventListener('wheel', handleWheel);
    }, [handleWheel]);

    const handleHoverAction = ({ id, type, action }: ElementInteractionHoverProps) => {
        if (![EditorTool.SELECT, EditorTool.DELETE, EditorTool.DIVIDE].includes(activeTool)) return setHoveredElement(null);
        if (action === 'leave') return setHoveredElement(null);
        if (activeTool === EditorTool.DIVIDE && type !== 'bar') return setHoveredElement(null);
        setHoveredElement({ id, type });
    };

    const handlePointerClick = (interaction?: ElementInteractionSelectProps) => {
        switch (activeTool) {
            case EditorTool.SELECT:
                if (!interaction) return setSelectedElement(null);
                return setSelectedElement({ id: interaction.id, type: interaction.type });
            case EditorTool.BAR:
                if (layoutAnchor?.connectable !== 'bar' || !layoutAnchor.side) return;
                addBarAtNode(layoutAnchor.id, layoutAnchor.side, EDITOR_CONFIG.defaults.bar);
                return setLayoutAnchor(null);
            case EditorTool.SUPPORT:
                if (layoutAnchor?.connectable !== 'support') return;
                addElement({ type: 'support', params: { nodeId: layoutAnchor.id } });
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
                return requestDelete({ id: interaction.id, type: interaction.type });
        }
    };

    const handleDiagrammHover = (interaction: DiagrammInteractionHoverProps) => {
        if (![
            EditorTool.SELECT, EditorTool.D_ZOOM_IN, EditorTool.D_ZOOM_OUT, EditorTool.D_ZOOM_RESET
        ].includes(activeTool)) return setHoveredDiagramm(null);
        if (interaction.action === 'leave') return setHoveredDiagramm(null);
        setHoveredDiagramm(interaction.type);
    }

    const handleDiagrammClick = (interaction?: DiagrammInteractionSelectProps) => {
        switch (activeTool) {
            case EditorTool.SELECT:
                if (!interaction) return setSelectedDiagramm(null);
                return setSelectedDiagramm(interaction.type);
            case EditorTool.D_ZOOM_IN:
                if (!interaction) return;
                return setScale(interaction.type, EDITOR_CONFIG.diagramms.zoomFactor);
            case EditorTool.D_ZOOM_OUT:
                if (!interaction) return;
                return setScale(interaction.type, -EDITOR_CONFIG.diagramms.zoomFactor);
            case EditorTool.D_ZOOM_RESET:
                if (!interaction) return;
                return resetScale(interaction.type);
        }
    }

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
            <g ref={structureLayerRef} transform={transform}>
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
                <DiagrammInteractionLayer
                    layout={layout}
                    onSelect={handleDiagrammClick}
                    onHoverAction={handleDiagrammHover}
                />
            </g>
        </svg>
    );
};