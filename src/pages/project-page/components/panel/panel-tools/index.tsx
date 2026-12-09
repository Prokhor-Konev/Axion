import React from 'react';
import { useShallow } from 'zustand/shallow';

import { RoughSurface } from '@components/rough-surface';
import { Icon } from '@icons/index';
import { useEditorStore } from '@src/store/editor.store';

import { EditorTool, EditorToolItem } from '../../editor/types';
import s from './styles.module.scss';


const tools: EditorToolItem[] = [
    { type: EditorTool.SELECT, label: 'Выбор', shortcut: 'V', iconType: 'cursor' },
    { type: EditorTool.BAR, label: 'Стержень', shortcut: 'B', iconType: 'bar' },
    { type: EditorTool.SUPPORT, label: 'Опора', shortcut: 'S', iconType: 'support' },
    { type: EditorTool.FORCE, label: 'Продольная сила', shortcut: 'F', iconType: 'force' },
    { type: EditorTool.DISTRIBUTED_LOAD, label: 'Погонная нагрузка', shortcut: 'L', iconType: 'distributed-load' },
    { type: EditorTool.DIVIDE, label: 'Разделение', shortcut: 'D', iconType: 'divide' },
    { type: EditorTool.DELETE, label: 'Удаление', shortcut: 'Delete', iconType: 'trash' },
];

export const PanelTools: React.FC = () => {
    const { activeTool, setActiveTool, empty } = useEditorStore(useShallow(s => ({ ...s })));
    
    const handleClick = (tool: EditorToolItem) => {
        if (empty && tool.type !== EditorTool.SELECT) return;
        setActiveTool(tool.type);
    }

    return (
        <div className={s.container}>
            {tools.map(tool => (
                <RoughSurface
                    key={tool.type}
                    renderPath={'rect'}
                    baseSize={{ width: 48, height: 48 }}
                    className={`${s['tool-surface']} ${empty && tool.type !== EditorTool.SELECT ? s['disabled'] : ''}`}
                    contentClassName={s['tool-content']}
                    needFocus={empty && tool.type !== EditorTool.SELECT
                        ? false
                        : activeTool !== tool.type
                    }
                    needHover={empty && tool.type !== EditorTool.SELECT
                        ? false
                        : activeTool !== tool.type
                    }
                    states={{
                        normal: { fill: 'transparent', stroke: activeTool === tool.type ? 'accent' : 'transparent' },
                        hover: { fill: 'transparent', stroke: 'stroke', }
                    }}
                    on={{
                        click: () => handleClick(tool)
                    }}
                >
                    <div className={`${s['content-container']} ${activeTool === tool.type ? s.active : ''}`}>
                        <span className={s.icon}>
                            <Icon
                                type={tool.iconType}
                                color={activeTool === tool.type
                                    ? 'var(--accent)'
                                    : empty && tool.type !== EditorTool.SELECT
                                        ? 'var(--gray-1)'
                                        : 'var(--stroke)'
                                }
                                size={32}
                            />
                        </span>

                        <span className={s.label}>
                            {tool.label}
                        </span>
                    </div>
                </RoughSurface>
            ))}
        </div>
    );
};