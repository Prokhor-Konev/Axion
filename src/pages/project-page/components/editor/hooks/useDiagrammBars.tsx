import { useMemo } from 'react';
import { useShallow } from 'zustand/shallow';

import { Polynomial } from '@api/projects-api/types';
import { DiagrammScales, DiagrammType, useEditorResultsStore } from '@store/editor-results.store';

import { EDITOR_CONFIG } from '../config';
import { DiagrammBarData, DiagrammPoint, LayoutModel, Polynomials } from '../types';
import {
    getDiagrammDimensions, getEffectiveDiagrammScale, getPolynomialPoints
} from '../utils/diagramms';
import { getMaxBarHeight } from '../utils/ranking';


type CalculatedDiagrammBar = {
    barId: string;
    barLength: number;
    nx: DiagrammPoint[];
    sigmaX: DiagrammPoint[];
    ux: DiagrammPoint[];
    polynomialNx: Polynomial;
    polynomialSigmaX: Polynomial;
    polynomialUx: Polynomial;
    x1: number;
    x2: number;
}

type PositionedDiagramm = {
    type: DiagrammType;
    bars: DiagrammBarData[];
    zeroY: number;
    maxY: number;
    scaleY: number;
    polynomials: Polynomials;
}

type DiagrammDefinition = {
    type: DiagrammType;
    selector: (bar: CalculatedDiagrammBar) => DiagrammPoint[];
    pSelector: (bar: CalculatedDiagrammBar) => Polynomial;
}

const DIAGRAMMS: DiagrammDefinition[] = [
    { type: DiagrammType.NX, selector: b => b.nx, pSelector: b => b.polynomialNx },
    { type: DiagrammType.SIGMA_X, selector: b => b.sigmaX, pSelector: b => b.polynomialSigmaX },
    { type: DiagrammType.UX, selector: b => b.ux, pSelector: b => b.polynomialUx },
]

export const useDiagrammBars = (layout: LayoutModel) => {
    const { results, scales, visibility, model } = useEditorResultsStore(useShallow(s => ({
        results: s.results,
        scales: s.scales,
        visibility: s.visibility,
        model: s.model
    })));

    const calculatedBars = useMemo<CalculatedDiagrammBar[]>(() => {
        if (!results) return [];
        const barIndexes = new Map(layout.bars.map(b => [b.id, b]));
        return results.bars.flatMap(b => {
            const bar = barIndexes.get(b.barId);
            if (!bar) return [];
            const deltaX = Math.abs(bar.x2 - bar.x1);
            return [{
                barId: bar.id,
                x1: bar.x1,
                x2: bar.x2,
                barLength: bar.length,
                nx: getPolynomialPoints(b.nx, bar.length, deltaX),
                sigmaX: getPolynomialPoints(b.sigmaX, bar.length, deltaX),
                ux: getPolynomialPoints(b.ux, bar.length, deltaX),
                polynomialNx: b.nx,
                polynomialSigmaX: b.sigmaX,
                polynomialUx: b.ux
            } as CalculatedDiagrammBar]
        })
    }, [results, layout])

    const effectiveScales = useMemo(() => {
        const barLengths = new Map(layout.bars.map(b => [b.id, b.length]));
        return Object.fromEntries(
            DIAGRAMMS.map(({ type }) => {
                const polynomials = results?.bars.flatMap(b => {
                    const barLength = barLengths.get(b.barId);
                    return barLength === undefined ? [] : [{ polynomial: b[type], barLength }];
                }) ?? [];

                return [type, getEffectiveDiagrammScale(polynomials, scales[type])];
            })
        ) as DiagrammScales;
    }, [results, layout.bars, scales]);

    const positionedBars = useMemo(() => {
        if (!model) return [];
        const visible = DIAGRAMMS.filter(v => visibility[v.type]);
        const result: PositionedDiagramm[] = [];

        const maxArea = getMaxBarHeight(model);
        const { support, bar } = EDITOR_CONFIG.dimensions;
        let offsetY = layout.axisY + maxArea / 2 + support.height + bar.lengthOffset;
        visible.forEach(d => {
            const scaleY = effectiveScales[d.type];
            const bars: DiagrammBarData[] = calculatedBars.map(b => ({
                barId: b.barId,
                x1: b.x1,
                x2: b.x2,
                barLength: b.barLength,
                points: d.selector(b),
            }))

            const polynomials = calculatedBars.map(b => ({ polynomial: d.pSelector(b), barLength: b.barLength }));
            const dimensions = getDiagrammDimensions(polynomials, scaleY);

            const zeroY = offsetY + EDITOR_CONFIG.diagramms.gap - dimensions.min;
            offsetY = zeroY + dimensions.max;
            result.push({ type: d.type, bars, zeroY, maxY: offsetY, scaleY, polynomials });
        })

        return result;
    }, [calculatedBars, layout.axisY, scales, visibility, model, effectiveScales])

    const maxDiagrammY = useMemo(() => Math.max(...positionedBars.map(d => d.maxY)), [positionedBars])

    return { positionedBars, maxDiagrammY };
}