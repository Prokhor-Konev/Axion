import { useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { useEditorStore } from '@src/store/editor.store';

import { EditorTool } from '../types';


export const useSelectedOpacity = (id: string) => {
    const { selected, hovered, tool } = useEditorStore(useShallow(s => ({
        selected: s.selectedElement,
        hovered: s.hoveredElement,
        tool: s.activeTool
    })));
    const [opacity, setOpacity] = useState(1);
    const intervalRef = useRef<number | null>(null);

    useEffect(() => {
        if (selected?.id !== id) return void setOpacity(1);
        intervalRef.current = setInterval(() => setOpacity(p => p === 0.2 ? 1 : 0.2), 800);
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
            setOpacity(1);
        };
    }, [selected])

    return hovered?.id === id && [EditorTool.DELETE, EditorTool.DIVIDE].includes(tool)
        ? 0.5
        : opacity;
}