import { StructureBar, StructureModel } from '@api/projects-api/types';

import {
    LayoutBar, LayoutDistributedLoad, LayoutForce, LayoutModel, LayoutNode, LayoutSupport
} from '../types';


export const getStructureLayout = (
    model: StructureModel,
    width: number,
    height: number,
    barLengths: Map<string, number>
): LayoutModel => {
    const axisY = height / 2;

    const orderedNodes = [...model.nodes].sort((a, b) => a.x - b.x);

    if (orderedNodes.length === 0) return {
        bars: [], nodes: [], supports: [],
        forces: [], distributedLoads: [], axisY
    };

    const barsByNodes = new Map<string, StructureBar>();
    for (const bar of model.bars) {
        const key = [bar.startNodeId, bar.endNodeId].sort().join(':');
        barsByNodes.set(key, bar);
    }
    const segments = orderedNodes.slice(1).map((node, i) => {
        const prev = orderedNodes[i];
        const key = [prev.id, node.id].sort().join(':');
        return { prev, node, bar: barsByNodes.get(key) };
    });

    const totalWidth = segments.reduce(
        (sum, segments) => sum + (segments.bar
            ? barLengths.get(segments.bar.id) ?? 50
            : 0),
        0);

    let cursorX = (width - totalWidth) / 2;

    const nodes: LayoutNode[] = [{
        ...orderedNodes[0],
        x1: cursorX, x2: cursorX,
        y: axisY
    }];
    const bars: LayoutBar[] = [];

    for (const segment of segments) {
        if (!segment.bar) continue;
        const x1 = cursorX;
        const x2 = x1 + (barLengths.get(segment.bar.id) ?? 50);
        bars.push({ ...segment.bar, x1, x2, y: axisY });
        cursorX = x2;
        nodes.push({ ...segment.node, x1: cursorX, x2: cursorX, y: axisY });
    }

    const nodePositions = new Map(nodes.map(n => [n.id, n]));
    const barsPositions = new Map(bars.map(b => [b.id, b]));

    const supports: LayoutSupport[] = model.supports
        .map(s => {
            const position = nodePositions.get(s.nodeId);
            if (!position) return null;
            const { id, x1, x2, y } = position;
            return { ...s, nodeId: id, x1, x2, y };
        })
        .filter((s): s is LayoutSupport => s !== null);

    const forces: LayoutForce[] = model.forces
        .map(f => {
            const pos = nodePositions.get(f.nodeId);
            if (!pos) return null;
            const { id, x1, x2, y } = pos;
            return { ...f, nodeId: id, x1, x2, y }
        })
        .filter((f): f is LayoutForce => f !== null);

    const distributedLoads: LayoutDistributedLoad[] = model.distributedLoads
        .map(dl => {
            const pos = barsPositions.get(dl.barId);
            if (!pos) return null;
            const { id, x1, x2, y } = pos;
            return { ...dl, barId: id, x1, x2, y }
        })
        .filter((f): f is LayoutDistributedLoad => f !== null);



    return { bars, nodes, supports, forces, distributedLoads, axisY };
}