import { useMemo } from 'react';
import { useShallow } from 'zustand/shallow';

import { useEditorResultsStore } from '@store/editor-results.store';
import { EditorMode, useEditorToolbarStore } from '@store/editor-toolbar.store';
import { useEditorStore } from '@store/editor.store';


export const useModeModel = () => {
    const model = useEditorStore(useShallow(s => s.model));
    const resultsModel = useEditorResultsStore(useShallow(s => s.model));
    const mode = useEditorToolbarStore(useShallow(s => s.mode));
    return useMemo(() => (
        mode === EditorMode.RESULTS && resultsModel
            ? resultsModel
            : model
    ), [model, mode, resultsModel])
}