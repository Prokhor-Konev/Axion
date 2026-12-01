import React, { useState } from 'react';

import { EditorTool, EditorToolItem } from '../../editor/types';
import s from './styles.module.scss';


const tools: EditorToolItem[] = [
    { id: EditorTool.SELECT, label: 'Выбор', shortcut: 'V', },
    { id: EditorTool.BAR, label: 'Стержень', shortcut: 'B', },
    { id: EditorTool.SUPPORT, label: 'Опора', shortcut: 'S', },
    { id: EditorTool.FORCE, label: 'Сила', shortcut: 'F', },
    { id: EditorTool.DISTRIBUTED_LOAD, label: 'Распределённая нагрузка', shortcut: 'L', },
    { id: EditorTool.DIVIDE, label: 'Разделение', shortcut: 'D', },
    { id: EditorTool.DELETE, label: 'Удаление', shortcut: 'Delete', },
];

export const PanelTools: React.FC = () => {
    const [activeTool, setActiveTool] = useState<EditorTool>(EditorTool.SELECT);

    return (
        <div className={s.container}>
            {tools.map(tool => (
                <button
                    key={tool.id}
                    type='button'
                    className={`${s.tool} ${activeTool === tool.id ? s.active : ''}`}
                    onClick={() => setActiveTool(tool.id)}
                    title={`${tool.label}${tool.shortcut ? ` (${tool.shortcut})` : ''}`}
                    aria-pressed={activeTool === tool.id}
                >
                    <span className={s.icon}>
                        {getToolSymbol(tool.id)}
                    </span>

                    <span className={s.label}>
                        {tool.label}
                    </span>
                </button>
            ))}
        </div>
    );
};

function getToolSymbol(tool: EditorTool): string {
    switch (tool) {
        case EditorTool.SELECT: return '↖';
        case EditorTool.BAR: return '━';
        case EditorTool.SUPPORT: return '⊥';
        case EditorTool.FORCE: return '→';
        case EditorTool.DISTRIBUTED_LOAD: return '≋';
        case EditorTool.DIVIDE: return '✂';
        case EditorTool.DELETE: return '⌫';
    }
}