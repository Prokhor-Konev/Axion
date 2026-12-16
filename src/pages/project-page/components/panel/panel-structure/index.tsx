import React, { useMemo, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { MotionDiv } from '@components/motion-div';
import { RoughSurface } from '@components/rough-surface';
import { useModeModel } from '@hooks/useModeModel';
import { Icon } from '@icons/index';
import { EditorTool, useEditorToolbarStore } from '@store/editor-toolbar.store';
import {
    isStructureBar, isStructureDistributedLoad, isStructureForce, isStructureNode,
    isStructureSupport, useEditorStore
} from '@store/editor.store';

import s from './styles.module.scss';


const MODEL_GROUP_LABELS: Record<string, string> = {
    nodes: 'Узлы',
    bars: 'Стержни',
    supports: 'Опоры',
    forces: 'Продольные силы',
    distributedLoads: 'Погонные нагрузки'
}

const ELEMENT_BY_GROUP_LABELS: Record<string, string> = {
    nodes: 'Узел',
    bars: 'Стержень',
    supports: 'Опора',
    forces: 'Сила',
    distributedLoads: 'Нагрузка'

}

export const PanelStructure: React.FC = () => {
    const model = useModeModel();
    const tool = useEditorToolbarStore(useShallow(s => s.activeTool));
    const { selected, setSelected } = useEditorStore(useShallow((s => ({ selected: s.selectedElement, setSelected: s.setSelectedElement }))))

    const tree = useMemo(() => {
        const { id, ...rest } = model;
        return Object.entries(rest);
    }, [model])

    const [opened, setOpened] = useState<Record<string, boolean>>({
        nodes: false,
        bars: false,
        supports: false,
        forces: false,
        distributedLoads: false
    })

    const hasOpened = useMemo(() => Object.values(opened).some(v => v), [opened]);

    return (
        <div className={s.container}>
            {tree.map(group => (
                <div className={s['tree-element']}>
                    <RoughSurface
                        renderPath={'rect'}
                        baseSize={{ width: 32, height: 40 }}
                        className={s['group-row']}
                        contentClassName={s['group-row-content']}
                        on={{
                            click: () => setOpened(p => ({
                                [group[0]]: !p[group[0]],
                                ...Object.entries(p).reduce((acc, cur) => ({
                                    ...acc,
                                    ...(cur[0] !== group[0] ? { [cur[0]]: false } : {})
                                }), {})
                            }))
                        }}
                        needFocus
                        states={{
                            normal: { fill: 'transparent', stroke: opened[group[0]] ? 'stroke' : 'transparent' },
                            hover: { fill: 'transparent', stroke: 'stroke', scale: 1.1 }
                        }}
                        style={{ background: 'none' }}
                    >
                        <div
                            className={s.title}
                            style={{ color: hasOpened && !opened[group[0]] ? 'var(--gray-1)' : 'var(--stroke)' }}
                        >
                            {MODEL_GROUP_LABELS[group[0]]}
                        </div>
                        <div className={s.meta}>
                            <div className={s.count}>{group[1].length}</div>
                            <div className={s.arrow}>
                                <Icon
                                    type='arrow-down'
                                    color={hasOpened && !opened[group[0]] ? 'var(--gray-1)' : 'var(--stroke)'}
                                    style={{ transform: `rotateX(${opened[group[0]] ? '180deg' : '0deg'})`, transition: '.2s linear all' }}
                                />
                            </div>
                        </div>
                    </RoughSurface>
                    {opened[group[0]]
                        ? <MotionDiv className={s['group-content']}>
                            {group[1].map(e => {
                                let elementData = '';
                                if (isStructureBar(e) || isStructureNode(e)) elementData = `№${e.number}`
                                if (isStructureSupport(e)) elementData = `(Узел ${model.nodes.find(n => n.id === e.nodeId)?.number})`
                                if (isStructureForce(e)) {
                                    elementData = `(Узел ${model.nodes.find(n => n.id === e.nodeId)?.number}, ${Math.sign(e.value) > 0 ? 'вправо' : 'влево'})`
                                }
                                if (isStructureDistributedLoad(e)) elementData = `(Стержень ${model.bars.find(n => n.id === e.barId)?.number})`

                                return (
                                    <RoughSurface
                                        renderPath={'rect'}
                                        baseSize={{ width: 32, height: 40 }}
                                        className={s['element-row']}
                                        contentClassName={s['element-row-content']}
                                        on={{
                                            click: () => tool === EditorTool.SELECT
                                                ? setSelected({ id: e.id, type: group[0].slice(0, -1) as any })
                                                : undefined
                                        }}
                                        needFocus={tool === EditorTool.SELECT && selected?.id !== e.id}
                                        needHover={tool === EditorTool.SELECT && selected?.id !== e.id}
                                        states={{
                                            normal: { fill: 'transparent', stroke: selected?.id === e.id ? 'accent' : 'transparent' },
                                            hover: { fill: 'transparent', stroke: 'gray-1', scale: 1.1 }
                                        }}
                                        style={{ background: 'none' }}
                                        padding={'0 16px'}
                                    >
                                        <div className={`${s['element-meta']} ${selected?.id === e.id ? s.selected : ''}`}>
                                            <div className={s.label}>{ELEMENT_BY_GROUP_LABELS[group[0]]}</div>
                                            {elementData ? <div className={s.data}>{elementData}</div> : ''}
                                        </div>
                                    </RoughSurface>
                                )
                            })}
                        </MotionDiv>
                        : null
                    }
                </div>
            ))
            }
        </div >
    )
}