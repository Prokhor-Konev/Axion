import { AnimatePresence } from 'motion/react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { Button } from '@components/button';
import { IconButton } from '@components/icon-button';
import { MotionDiv } from '@components/motion-div';
import { RoughSurface } from '@components/rough-surface';
import { useEditorStore } from '@src/store/editor.store';

import { GridLayer } from './components/layers/grid-layer';
import { InteractionLayer } from './components/layers/interaction-layer';
import { RenderLayer } from './components/layers/render-layer';
import { EDITOR_CONFIG } from './config';
import s from './styles.module.scss';
import { EditorViewport } from './types';
import { panViewport, zoomViewport } from './utils/viewport';


export const Editor: React.FC = () => {
    //#region Store
    const { empty, addInitialSupport } = useEditorStore(useShallow(s => ({
        empty: s.empty,
        addInitialSupport: s.addInitialSupport
    })));
    //#endregion

    //#region Refs
    const containerRef = useRef<HTMLDivElement>(null);
    //#endregion

    //#region State
    const [size, setSize] = useState({ width: 0, height: 0 });
    const [viewport, setViewport] = useState<EditorViewport>(EDITOR_CONFIG.viewport.default);
    //#endregion

    //#region Computed
    const viewBox = useMemo(() => `0 0 ${size.width} ${size.height}`, [size.width, size.height]);
    //#endregion

    //#region Callbacks
    const zoomAt = useCallback((screenX: number, factor: number) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        const cursorX = screenX - rect.left;
        setViewport(current => zoomViewport(current, cursorX, factor));
    }, []);

    const zoomIn = useCallback(() => setViewport(current => zoomViewport(
        current, size.width / 2, EDITOR_CONFIG.viewport.zoomFactor
    )), [size.width]);

    const zoomOut = useCallback(() => setViewport(current => zoomViewport(
        current, size.width / 2, 1 / EDITOR_CONFIG.viewport.zoomFactor
    )), [size.width]);

    const pan = useCallback((deltaX: number) => setViewport(current => panViewport(
        current, deltaX
    )), []);

    const resetViewport = useCallback(() => setViewport(EDITOR_CONFIG.viewport.default), []);
    //#endregion

    //#region Effects
    useEffect(() => {
        if (!containerRef.current) return;
        const observer = new ResizeObserver(([entry]) => setSize({
            width: entry.contentRect.width,
            height: entry.contentRect.height
        }));
        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, []);
    //#endregion

    return (
        <div className={s.container}>
            <div ref={containerRef} className={s['canvas-container']}>
                <GridLayer
                    width={size.width}
                    height={size.height}
                    viewBox={viewBox}
                    viewport={viewport}
                />
                <RenderLayer
                    width={size.width}
                    height={size.height}
                    viewBox={viewBox}
                    viewport={viewport}
                />
                <InteractionLayer
                    width={size.width}
                    height={size.height}
                    viewBox={viewBox}
                    viewport={viewport}
                    onZoomAt={zoomAt}
                    onPan={pan}
                />
                {empty
                    ? <div className={s.hint}>
                        <RoughSurface
                            renderPath="rect"
                            contentClassName={s['hint-container']}
                            needHover={false}
                            states={{ normal: { fill: 'bg-2', stroke: 'stroke' } }}
                        >
                            <span className={s['hint-title']}>Рабочая область Axion</span>
                            <span className={s['hint-description']}>
                                Для начала работы в редакторе создаёте начальную опору
                            </span>
                            <Button
                                type="secondary"
                                color="stroke"
                                style={{ background: 'none' }}
                                onClick={() => addInitialSupport()}
                            >
                                Создать начальную опору
                            </Button>
                        </RoughSurface>
                    </div>
                    : null
                }
            </div>

            <div className={s.toolbar}>
                <RoughSurface
                    renderPath="rect"
                    needHover={false}
                    baseSize={{ width: 256, height: 64 }}
                    states={{ normal: { fill: 'bg-2', stroke: 'stroke' } }}
                    padding={0}
                    className={s['toolbar-surface']}
                    contentClassName={s['toolbar-content']}
                >
                    <IconButton
                        iconType='zoom-in'
                        iconSize={32}
                        base={{ fill: 'transparent', stroke: 'transparent', iconColor: 'stroke' }}
                        active={{ fill: 'transparent', stroke: 'transparent', iconColor: 'accent', style: { transform: 'scale(1.1)' } }}
                        onClick={() => zoomIn()}
                    />
                    <IconButton
                        iconType='zoom-out'
                        iconSize={32}
                        base={{ fill: 'transparent', stroke: 'transparent', iconColor: 'stroke' }}
                        active={{ fill: 'transparent', stroke: 'transparent', iconColor: 'accent', style: { transform: 'scale(1.1)' } }}
                        onClick={() => zoomOut()}
                    />
                    <AnimatePresence>
                        {viewport.scale !== EDITOR_CONFIG.viewport.default.scale
                            ? <MotionDiv>
                                <IconButton
                                    iconType='reset-zoom'
                                    iconSize={32}
                                    base={{ fill: 'transparent', stroke: 'transparent', iconColor: 'stroke' }}
                                    active={{ fill: 'transparent', stroke: 'transparent', iconColor: 'accent', style: { transform: 'scale(1.1)' } }}
                                    onClick={() => resetViewport()}
                                />
                            </MotionDiv>
                            : null
                        }
                    </AnimatePresence>
                </RoughSurface>
            </div>
        </div>
    );
};