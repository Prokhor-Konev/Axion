
import { CalculatedResult, StructureModel } from '@api/projects-api/types';
import { DiagrammType } from '@store/editor-results.store';


export type DiagrammTableRow = {
    key: string;
    barNumber: number;
    x: number;
    value: number;
    limit?: number;
    status?: 'normal' | 'equal' | 'exceeded';
};

const getStressStatus = (value: number, limit: number): DiagrammTableRow['status'] => {
    const actual = Math.abs(value);
    const threshold = Math.abs(limit);
    const epsilon = Math.max(1, threshold) * 1e-9;

    if (actual > threshold + epsilon) return 'exceeded';
    if (Math.abs(actual - threshold) <= epsilon) return 'equal';

    return 'normal';
};

const getOrderedBars = (model: StructureModel) => {
    const nodesMap = new Map(model.nodes.map(node => [node.id, node]));

    return [...model.bars].sort((a, b) => {
        const aStart = nodesMap.get(a.startNodeId)?.x ?? 0;
        const aEnd = nodesMap.get(a.endNodeId)?.x ?? 0;
        const bStart = nodesMap.get(b.startNodeId)?.x ?? 0;
        const bEnd = nodesMap.get(b.endNodeId)?.x ?? 0;

        return Math.min(aStart, aEnd) - Math.min(bStart, bEnd);
    });
};

const createTableRow = (
    bar: StructureModel['bars'][number],
    x: number,
    globalX: number,
    coefficients: [number, number, number],
    type: DiagrammType,
): DiagrammTableRow => {
    const [a0, a1, a2] = coefficients;
    const value = a0 + a1 * x + a2 * x ** 2;

    if (type !== DiagrammType.SIGMA_X) {
        return {
            key: `${bar.id}-${globalX}`,
            x: globalX,
            barNumber: bar.number,
            value,
        };
    }

    return {
        key: `${bar.id}-${globalX}`,
        x: globalX,
        barNumber: bar.number,
        value,
        limit: bar.stress,
        status: getStressStatus(value, bar.stress),
    };
};

export const getDiagrammTableRows = (model: StructureModel, results: CalculatedResult, type: DiagrammType, step: number): DiagrammTableRow[] => {
    if (!Number.isFinite(step) || step <= 0) return [];

    const resultsMap = new Map(results.bars.map(bar => [bar.barId, bar]));
    const orderedBars = getOrderedBars(model);

    let globalOffset = 0;

    return orderedBars.flatMap(bar => {
        const polynomial = resultsMap.get(bar.id)?.[type];

        if (!polynomial) {
            globalOffset += bar.length;
            return [];
        }

        const count = Math.floor(bar.length / step);
        const coordinates = Array.from({ length: count + 1 }, (_, i) => i * step);

        const lastX = coordinates.at(-1) ?? 0;

        if (bar.length - lastX > 1e-9) coordinates.push(bar.length);
        else coordinates[coordinates.length - 1] = bar.length;


        const rows = coordinates.map(x => createTableRow(bar, x, globalOffset + x, polynomial.coefficients, type));

        globalOffset += bar.length;

        return rows;
    });
};

export const getDiagrammValueAtPoint = (model: StructureModel, results: CalculatedResult, type: DiagrammType, globalX: number): DiagrammTableRow | null => {
    if (!Number.isFinite(globalX) || globalX < 0) return null;

    const resultsMap = new Map(results.bars.map(bar => [bar.barId, bar]));
    const orderedBars = getOrderedBars(model);

    const totalLength = orderedBars.reduce((sum, bar) => sum + bar.length, 0);

    if (globalX > totalLength) return null;

    let offset = 0;

    for (let i = 0; i < orderedBars.length; i++) {
        const bar = orderedBars[i];
        const end = offset + bar.length;
        const isLast = i === orderedBars.length - 1;

        if (globalX < end || (isLast && globalX <= end)) {
            const polynomial = resultsMap.get(bar.id)?.[type];

            if (!polynomial) return null;

            const localX = Math.max(0, Math.min(bar.length, globalX - offset));

            return createTableRow(bar, localX, globalX, polynomial.coefficients, type);
        }

        offset = end;
    }

    return null;
};
