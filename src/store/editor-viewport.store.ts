import { create } from 'zustand';

import { EDITOR_CONFIG } from '@pages/project-page/components/editor/config';
import { EditorViewport, ViewportSize } from '@pages/project-page/components/editor/types';
import { panViewport, zoomViewport } from '@pages/project-page/components/editor/utils/viewport';


export const useEditorViewportStore = create<{
    viewport: EditorViewport;
    size: ViewportSize;

    setSize: (size: ViewportSize) => void;
    pan: (deltaX: number, deltaY: number) => void;
    zoomAt: (x: number, y: number, factor: number) => void;
    resetViewport: () => void;
}>(
    (set, get) => ({
        viewport: EDITOR_CONFIG.viewport.default,
        size: { width: 0, height: 0 },
        setSize: (size) => set({ size }),
        pan: (deltaX, deltaY) => set((state) => ({
            viewport: panViewport(state.viewport, deltaX, deltaY)
        })),
        zoomAt: (x, y, factor) => {
            const { viewport, size } = get();
            if (!size.width || !size.height) return;
            set({ viewport: zoomViewport(viewport, x, y, factor, size.height) });
        },
        resetViewport: () => set({ viewport: { ...EDITOR_CONFIG.viewport.default } })
    }),
);