import { AnimatePresence } from 'motion/react';
import React, { useEffect, useMemo } from 'react';
import { useShallow } from 'zustand/shallow';

import { Button } from '@components/button';
import { IconButton } from '@components/icon-button';
import { Loader } from '@components/loader';
import { MotionDiv } from '@components/motion-div';
import { RoughSurface } from '@components/rough-surface';
import { Tooltip } from '@components/tooltip';
import { Icon } from '@icons/index';
import { useEditorResultsStore } from '@store/editor-results.store';
import {
    EditorMode, EditorModeItem, EditorTool, EditorToolItem, useEditorToolbarStore
} from '@store/editor-toolbar.store';
import { useEditorStore } from '@store/editor.store';
import { usePreviewStore } from '@store/preview.store';
import { useProjectsStore } from '@store/projects.store';
import { useSendToast } from '@store/toasts.store';

import s from './styles.module.scss';


const modes: EditorModeItem[] = [
    { type: EditorMode.MODEL, label: 'Конструкция', icon: 'model' },
    { type: EditorMode.RESULTS, label: 'Результаты', icon: 'results' },
]

const editorTools: EditorToolItem[] = [
    { type: EditorTool.SELECT, label: 'Выбор', shortcut: 'V', iconType: 'cursor' },
    { type: EditorTool.BAR, label: 'Стержень', shortcut: 'B', iconType: 'bar' },
    { type: EditorTool.SUPPORT, label: 'Опора', shortcut: 'S', iconType: 'support' },
    { type: EditorTool.FORCE, label: 'Продольная сила', shortcut: 'F', iconType: 'force' },
    { type: EditorTool.DISTRIBUTED_LOAD, label: 'Погонная нагрузка', shortcut: 'L', iconType: 'distributed-load' },
    { type: EditorTool.DIVIDE, label: 'Разделение', shortcut: 'D', iconType: 'divide' },
    { type: EditorTool.DELETE, label: 'Удаление', shortcut: 'Delete', iconType: 'trash' },
];

const diagrammTools: EditorToolItem[] = [
    { type: EditorTool.SELECT, label: 'Выбор', shortcut: 'V', iconType: 'cursor' },
    { type: EditorTool.D_ZOOM_IN, label: 'Приближение эпюры', shortcut: 'V', iconType: 'zoom-in' },
    { type: EditorTool.D_ZOOM_OUT, label: 'Отдаление эпюры', shortcut: 'V', iconType: 'zoom-out' },
    { type: EditorTool.D_ZOOM_RESET, label: 'Сбросить масштаб эпюры', shortcut: 'V', iconType: 'reset-zoom' }
]

export const EditorToolbar: React.FC = () => {
    //#region Store
    const { activeTool, setActiveTool, mode, setMode } = useEditorToolbarStore(useShallow(s => ({ ...s })));
    const { emptyModel, model } = useEditorStore(useShallow(s => ({
        emptyModel: s.empty,
        model: s.model
    })));
    const { calculateModel, updateMeta, project, calcLoading } = useProjectsStore(useShallow(s => ({
        calculateModel: s.calculate,
        updateMeta: s.updateMeta,
        project: s.currentProject,
        calcLoading: s.loading.calculate
    })));
    const { results, projectId: resultsProjectId } = useEditorResultsStore(useShallow(s => ({ ...s })))
    const { generatePreview, generatedPreviews } = usePreviewStore(useShallow(s => ({ ...s })))
    const sendToast = useSendToast();
    //#endregion

    //#region Computed
    const currentTools = useMemo(() => {
        if (mode === EditorMode.MODEL) return editorTools;
        return diagrammTools;
    }, [mode])

    const isResultsDisabled = useMemo(() => results === null, [results]);

    const isResultsOutdated = useMemo(() => results?.modelId !== model.id, [results, model])
    //#endregion

    //#region Effects
    useEffect(() => {
        if (emptyModel) setActiveTool(EditorTool.SELECT);
    }, [emptyModel])

    useEffect(() => {
        setActiveTool(EditorTool.SELECT);
    }, [mode])

    useEffect(() => {
        setMode(EditorMode.MODEL);
        setActiveTool(EditorTool.SELECT);
    }, [resultsProjectId])
    //#endregion

    //#region Handlers
    const handleCalculate = async () => {
        if (!project || emptyModel) return;
        const previewData = generatedPreviews.get(project.id);
        if (previewData) await updateMeta({ id: project.id, previewData });
        else {
            const data = await generatePreview(project.id);
            await updateMeta({ id: project.id, previewData: data });
        };
        const success = await calculateModel({ id: project.id, model });
        if (success) sendToast({
            title: 'Успешный расчёт',
            type: 'success',
            description: 'Построеная Вами конструкция успешно рассчитана'
        })
    }
    //#endregion

    return (
        <div className={s.container}>
            <div className={s.tabs}>
                {modes.map(m => {
                    const disabledResults = m.type === EditorMode.RESULTS && isResultsDisabled;
                    return (
                        <RoughSurface
                            key={m.type}
                            renderPath='rect-top-round'
                            baseSize={{ width: 172, height: 36 }}
                            needFocus={m.type !== mode && !disabledResults}
                            needHover={m.type !== mode && !disabledResults}
                            states={{
                                normal: {
                                    fill: 'bg-2',
                                    stroke: disabledResults ? 'gray-1' : m.type === mode ? 'accent' : 'stroke',
                                    color: disabledResults ? 'gray-1' : m.type === mode ? 'accent' : 'stroke'
                                }
                            }}
                            style={{ alignItems: 'flex-start', padding: '4px 8px 0', cursor: disabledResults ? 'not-allowed' : 'pointer' }}
                            contentClassName={s.tab}
                            padding={0}
                            on={{ click: !disabledResults ? () => setMode(m.type) : undefined }}
                        >
                            <div className={s.icon}>
                                <Icon
                                    type={m.icon}
                                    size={24}
                                    color={disabledResults ? 'var(--gray-1)' : m.type === mode ? 'var(--accent)' : 'var(--stroke)'}
                                />
                            </div>
                            <div className={s.label}>{m.label}</div>
                        </RoughSurface>
                    )
                })}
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
                    <div className={s.tools}>
                        <AnimatePresence mode='sync'>
                            {currentTools.map(t => (
                                <Tooltip key={t.type} title={t.label}>
                                    <MotionDiv className={s.tool}>
                                        <IconButton
                                            iconType={t.iconType}
                                            iconSize={24}
                                            size={32}
                                            base={{ fill: 'transparent', stroke: 'transparent', iconColor: 'stroke' }}
                                            active={{ fill: 'transparent', stroke: 'stroke', iconColor: 'stroke' }}
                                            select={{ fill: 'transparent', stroke: 'accent', iconColor: 'accent' }}
                                            selected={t.type === activeTool}
                                            onClick={() => setActiveTool(t.type)}
                                            disabled={emptyModel && t.type !== EditorTool.SELECT}
                                        />
                                    </MotionDiv>
                                </Tooltip>
                            ))}
                        </AnimatePresence>
                    </div>
                    <AnimatePresence mode='sync'>
                        {mode === EditorMode.MODEL
                            ? <MotionDiv className={s.actions}>
                                <Button
                                    color='stroke'
                                    type='secondary'
                                    disabled={emptyModel || calcLoading}
                                    onClick={handleCalculate}
                                    contentClassName={s.button}
                                    width={142}
                                >
                                    <Loader loading={calcLoading} >
                                        Рассчитать
                                    </Loader>
                                </Button>
                            </MotionDiv>
                            : null
                        }
                    </AnimatePresence>
                </RoughSurface>
            </div>
            <AnimatePresence mode='sync'>
                {isResultsOutdated && mode === EditorMode.RESULTS
                    ? <MotionDiv className={s['results-outdated']}>
                        Конструкция изменилась. Отображаемые результаты являются устаревшими!
                    </MotionDiv>
                    : null
                }
            </AnimatePresence>
        </div>
    )
}