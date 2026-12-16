import { toPng } from 'html-to-image';

import { createStoreHook } from './create-store-hook';


export const usePreviewStore = createStoreHook<{
    previewElement: HTMLDivElement | null;
    setPreviewElement: (e: HTMLDivElement) => void;
    lastGenerationTimeoutId: number | null;
    generatedPreviews: Map<string, string>;
    schedulePreviewGenerate: (projectId: string) => void;
    generatePreview: (projectId: string) => Promise<string> | undefined;
}>()((set, get) => ({
    previewElement: null,
    setPreviewElement: e => set({ previewElement: e }),
    lastGenerationTimeoutId: null,
    generatedPreviews: new Map<string, string>(),
    schedulePreviewGenerate: projectId => set(state => {
        const { lastGenerationTimeoutId, generatePreview } = state;
        if (lastGenerationTimeoutId !== null) clearTimeout(lastGenerationTimeoutId);
        const generatedPreviews = new Map(state.generatedPreviews);
        generatedPreviews.delete(projectId);
        return {
            lastGenerationTimeoutId: setTimeout(() => generatePreview(projectId), 3000),
            generatedPreviews
        }
    }),
    generatePreview: projectId => {
        const { previewElement } = get();
        if (!previewElement) return;
        const promise = toPng(previewElement, {
            pixelRatio: 1,
            cacheBust: true
        })
        promise.then(data => {
            set(state => ({ generatedPreviews: state.generatedPreviews.set(projectId, data) }))
        });
        return promise;
    }
}), () => ({}))