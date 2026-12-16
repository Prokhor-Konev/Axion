import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { Button } from '@components/button';
import { RoughSurface } from '@components/rough-surface';
import { useEditorStore } from '@src/store/editor.store';
import { useEditorViewportStore } from '@store/editor-viewport.store';
import { usePreviewStore } from '@store/preview.store';
import { useProjectsStore } from '@store/projects.store';

import { EditorToolbar } from '../toolbar';
import { GridLayer } from './components/layers/grid-layer';
import { InteractionLayer } from './components/layers/interaction-layer';
import { RenderLayer } from './components/layers/render-layer';
import s from './styles.module.scss';


export const Editor: React.FC = () => {
    //#region Store
    const { currentProject } = useProjectsStore(useShallow(s => ({ ...s })));
    const { empty, addInitialSupport, model } = useEditorStore(useShallow(s => ({ ...s })));

    const { setPreviewElement, schedulePreviewGenerate } = usePreviewStore(useShallow(s => ({ ...s })))
    const { setSize: setViewportSize, resetViewport } = useEditorViewportStore(useShallow(s => ({ ...s })));
    //#endregion

    //#region Refs
    const containerRef = useRef<HTMLDivElement>(null);
    //#endregion

    //#region State
    const [size, setSize] = useState({ width: 0, height: 0 });
    //#endregion

    //#region Computed
    const viewBox = useMemo(() => `0 0 ${size.width} ${size.height}`, [size.width, size.height]);
    //#endregion

    //#region Callbacks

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

    useEffect(() => setViewportSize(size), [size, setViewportSize])

    useEffect(() => {
        if (!containerRef.current) return;
        setPreviewElement(containerRef.current);
    }, [containerRef])

    useEffect(() => {
        if (!currentProject?.id) return;
        schedulePreviewGenerate(currentProject.id);
    }, [model, currentProject])

    useEffect(() => resetViewport(), [currentProject?.id, resetViewport])
    //#endregion

    return (
        <div className={s.container}>
            <div ref={containerRef} className={s['canvas-container']}>
                <GridLayer
                    width={size.width}
                    height={size.height}
                    viewBox={viewBox}
                />
                <RenderLayer
                    width={size.width}
                    height={size.height}
                    viewBox={viewBox}
                />
                <InteractionLayer
                    width={size.width}
                    height={size.height}
                    viewBox={viewBox}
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

            <EditorToolbar />
        </div>
    );
};