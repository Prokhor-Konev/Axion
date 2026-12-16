import { useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { useEditorStore } from '@src/store/editor.store';
import { EditorTool, useEditorToolbarStore } from '@store/editor-toolbar.store';


export const useSelectedOpacity = (id: string) => {
    const { selected, hovered } = useEditorStore(useShallow(s => ({
        selected: s.selectedElement,
        hovered: s.hoveredElement
    })));
    const { tool } = useEditorToolbarStore(useShallow(s => ({ tool: s.activeTool })));
    const [opacity, setOpacity] = useState(1);
    const intervalRef = useRef<number | null>(null);

    useEffect(() => {
        if (selected?.id !== id) return void setOpacity(1);
        intervalRef.current = setInterval(() => setOpacity(p => p === 0.2 ? 1 : 0.2), 800);
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null
            }
            setOpacity(1);
        };
    }, [selected?.id, id])

    return hovered?.id === id && [EditorTool.DELETE, EditorTool.DIVIDE].includes(tool)
        ? 0.5
        : opacity;
}