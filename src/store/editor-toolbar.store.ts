import { useShallow } from 'zustand/shallow';

import { AvailableIcons } from '@icons/icons-config';

import { createStoreHook } from './create-store-hook';


export enum EditorTool {
    SELECT = 'select',
    BAR = 'bar',
    SUPPORT = 'support',
    FORCE = 'force',
    DISTRIBUTED_LOAD = 'distributed-load',
    DIVIDE = 'divide',
    DELETE = 'delete',
    D_ZOOM_IN = 'd-zoom-in',
    D_ZOOM_OUT = 'd-zoom-out',
    D_ZOOM_RESET = 'd-zoom-reset',
}

export enum EditorMode {
    MODEL = "MODEL",
    RESULTS = "RESULTS"
}

export interface EditorToolItem {
    type: EditorTool;
    label: string;
    shortcut?: string;
    iconType: AvailableIcons;
}

export interface EditorModeItem {
    type: EditorMode;
    label: string;
    icon: AvailableIcons;
}

export const useEditorToolbarStore = createStoreHook<{
    mode: EditorMode;
    setMode: (mode: EditorMode) => void;

    activeTool: EditorTool;
    setActiveTool: (tool: EditorTool) => void;

}>()((set) => ({
    mode: EditorMode.MODEL,
    setMode: mode => set({ mode }),

    activeTool: EditorTool.SELECT,
    setActiveTool: activeTool => set({ activeTool })
}), () => ({}));

export const useEditorToolbar = () => {
    return useEditorToolbarStore(useShallow(s => ({ ...s })));
}