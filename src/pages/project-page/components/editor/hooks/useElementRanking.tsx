import { useMemo } from 'react';

import { useEditorStore } from '@store/editor.store';

import { EDITOR_CONFIG } from '../config';
import { getModelRanking } from '../utils/ranking';


export const useLengthRank = (length: number, coefficient = EDITOR_CONFIG.dimensions.bar.widthByRank): number => {
    const model = useEditorStore(state => state.model);

    const rank = useMemo(() => getModelRanking(model, 'length').get(length) ?? 1, [model, length]);

    return rank * coefficient;
};

export const useAreaRank = (area: number, coefficient = EDITOR_CONFIG.dimensions.bar.heightByRank): number => {
    const model = useEditorStore(state => state.model);

    const rank = useMemo(() => getModelRanking(model, 'area').get(area) ?? 1, [model, area]);

    return rank * coefficient;
};

export const useLengthRanks = (coefficient = EDITOR_CONFIG.dimensions.bar.widthByRank) => {
    const model = useEditorStore(state => state.model);
    return useMemo(() => new Map(model.bars.map(bar => [
        bar.id,
        (getModelRanking(model, 'length').get(bar.length) ?? 1) * coefficient
    ])), [model, coefficient]);
};