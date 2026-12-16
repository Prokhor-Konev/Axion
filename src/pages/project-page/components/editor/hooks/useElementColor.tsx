import { useMemo } from 'react';
import { useShallow } from 'zustand/shallow';

import { useEditorStore } from '@src/store/editor.store';
import { EditorTool, useEditorToolbarStore } from '@store/editor-toolbar.store';
import { Theme, useTheme } from '@themes';


export const useElementColor = (
    id: string,
    preview: boolean,
    colors: {
        hover: keyof Theme['colors'],
        base: keyof Theme['colors'],
        preview: keyof Theme['colors']
    } = { hover: 'gray-1', base: 'stroke', preview: 'gray-1' }
) => {
    const { theme } = useTheme();
    const { hovered, selected } = useEditorStore(useShallow(s => ({
        selected: s.selectedElement,
        hovered: s.hoveredElement
    })));
    const { tool } = useEditorToolbarStore(useShallow(s => ({ tool: s.activeTool })));

    return useMemo(() => (
        preview
            ? theme.colors[colors.preview]
            : selected?.id === id
                ? theme.colors.accent
                : hovered?.id === id
                    ? tool !== EditorTool.DELETE
                        ? tool !== EditorTool.DIVIDE
                            ? theme.colors[colors.hover]
                            : theme.colors.success
                        : theme.colors.danger
                    : theme.colors[colors.base]
    ), [theme, selected, hovered, preview])
}