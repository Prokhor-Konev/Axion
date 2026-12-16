import { StructureModel } from '@api/projects-api/types';

import { EDITOR_CONFIG } from '../config';


type RankMetric = 'length' | 'area';

const GROUP_TOLERANCE = 0.4;
const MAX_GAP_MULTIPLIER = 3;

const rankingCache = new WeakMap<StructureModel, Record<RankMetric, Map<number, number>>>();

const getGeometricMean = (values: number[]): number => {
    if (!values.length) return 0;
    return Math.exp(values.reduce((sum, value) => sum + Math.log(value), 0) / values.length);
};

const getRankMap = (values: number[]): Map<number, number> => {
    const uniqueValues = [...new Set(values)]
        .filter(value => Number.isFinite(value) && value > 0)
        .sort((a, b) => a - b);

    const ranks = new Map<number, number>();

    if (!uniqueValues.length) return ranks;

    if (uniqueValues.length === 1) {
        ranks.set(uniqueValues[0], 1);
        return ranks;
    }

    const deltas = uniqueValues.slice(1).map((value, i) => value - uniqueValues[i]);
    const tolerance = getGeometricMean(deltas) * GROUP_TOLERANCE;
    const groups: number[][] = [[uniqueValues[0]]];

    deltas.forEach((delta, i) => {
        const value = uniqueValues[i + 1];
        const currentGroup = groups[groups.length - 1];

        if (delta <= tolerance) currentGroup.push(value);
        else groups.push([value]);
    });

    const groupDeltas = groups.slice(1).map((group, i) => group[0] - groups[i][groups[i].length - 1]);

    const minDelta = Math.min(...groupDeltas);
    const maxDelta = Math.max(...groupDeltas);

    let currentRank = 1;

    groups.forEach((group, groupIndex) => {
        group.forEach((value, valueIndex) => ranks.set(value, currentRank + valueIndex / group.length));
        if (groupIndex === groups.length - 1) return;
        const delta = groupDeltas[groupIndex];
        const multiplier = maxDelta === minDelta
            ? 1
            : 1 + (MAX_GAP_MULTIPLIER - 1)
            * (Math.log(delta) - Math.log(minDelta))
            / (Math.log(maxDelta) - Math.log(minDelta));
        currentRank += multiplier;
    });

    return ranks;
};

export const getModelRanking = (model: StructureModel, metric: RankMetric): Map<number, number> => {
    let cached = rankingCache.get(model);
    if (!cached) {
        cached = { length: new Map(), area: new Map() };
        rankingCache.set(model, cached);
    }
    if (cached[metric].size === 0 && model.bars.length > 0) {
        const values = model.bars.map(bar => bar[metric]);
        cached[metric] = getRankMap(values);
    }
    return cached[metric];
};

export const getMaxBarHeight = (model: StructureModel) => {
    return EDITOR_CONFIG.dimensions.bar.heightByRank * Math.max(
        ...getModelRanking(model, 'area').values()
    );
}