import { clamp } from 'lodash';

import { CalculatedResult, StructureModel } from '@api/projects-api/types';
import { EDITOR_CONFIG } from '@pages/project-page/components/editor/config';

import { createStoreHook } from './create-store-hook';


export enum DiagrammType {
    NX = 'nx',
    SIGMA_X = 'sigmaX',
    UX = 'ux'
}

export type DiagrammScales = Record<DiagrammType, number>;

export type DiagrammVisibility = Record<DiagrammType, boolean>;

const initialScales: DiagrammScales = {
    [DiagrammType.NX]: EDITOR_CONFIG.diagramms.baseScale,
    [DiagrammType.SIGMA_X]: EDITOR_CONFIG.diagramms.baseScale,
    [DiagrammType.UX]: EDITOR_CONFIG.diagramms.baseScale
}

const initialVisibility: DiagrammVisibility = {
    [DiagrammType.NX]: true,
    [DiagrammType.SIGMA_X]: true,
    [DiagrammType.UX]: true
}

export const useEditorResultsStore = createStoreHook<{
    projectId: string | null,
    results: CalculatedResult | null;
    model: StructureModel | null;
    scales: DiagrammScales;
    visibility: DiagrammVisibility;

    selectedDiagramm: DiagrammType | null;
    hoveredDiagramm: DiagrammType | null;

    setSelectedDiagramm: (selected: DiagrammType | null) => void;
    setHoveredDiagramm: (selected: DiagrammType | null) => void;

    updateResults: (projectId: string, res: CalculatedResult | null, model: StructureModel | null) => void;
    setScale: (type: DiagrammType, factor: number) => void;
    resetScale: (type: DiagrammType) => void;
    setVisibility: (type: DiagrammType, visibility: boolean) => void;
}>()((set) => ({
    projectId: null,
    results: null,
    model: null,
    scales: initialScales,
    visibility: initialVisibility,

    selectedDiagramm: null,
    hoveredDiagramm: null,

    setSelectedDiagramm: selectedDiagramm => set({ selectedDiagramm }),
    setHoveredDiagramm: hoveredDiagramm => set({ hoveredDiagramm }),

    updateResults: (projectId, results, model) => set({
        projectId,
        results,
        model,
        scales: initialScales,
        visibility: initialVisibility
    }),
    setScale: (type, factor) => set(s => ({
        scales: {
            ...s.scales,
            [type]: clamp(s.scales[type] + factor, EDITOR_CONFIG.diagramms.minScale, EDITOR_CONFIG.diagramms.maxScale)
        }
    })),
    resetScale: type => set(s => ({
        scales: { ...s.scales, [type]: initialScales[type] }
    })),
    setVisibility: (type, visibility) => set(s => ({
        visibility: { ...s.visibility, [type]: visibility }
    }))
}), () => ({}))