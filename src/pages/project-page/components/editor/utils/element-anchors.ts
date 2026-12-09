import { EDITOR_CONFIG } from '../config';
import { LayoutAnchor, LayoutElementType, LayoutModel } from '../types';


type ConnectTo = 'bars' | 'nodes';

type AnchorCache = Map<`${ConnectTo}-${LayoutElementType}`, LayoutAnchor[]>;

const anchorsCache = new WeakMap<LayoutModel, AnchorCache>();

const getAnchors = (
    layout: LayoutModel,
    connectTo: ConnectTo,
    connectable: LayoutElementType
): LayoutAnchor[] => {
    let cache = anchorsCache.get(layout);
    if (!cache) {
        cache = new Map();
        anchorsCache.set(layout, cache);
    }
    const key = `${connectTo}-${connectable}` as const;
    const cached = cache.get(key);
    if (cached) return cached;
    let anchors: LayoutAnchor[] = [];
    switch (connectable) {
        case 'bar':
            if (connectTo !== 'nodes') break;
            const used = new Map<string, { left: boolean, right: boolean }>();
            layout.bars.forEach(b => {
                const leftNode = used.get(b.startNodeId) ?? { left: false, right: false };
                const rightNode = used.get(b.endNodeId) ?? { left: false, right: false };
                used.set(b.startNodeId, { ...leftNode, right: true });
                used.set(b.endNodeId, { ...rightNode, left: true });
            })
            anchors = layout.nodes
                .filter(n => !used.get(n.id)?.left || !used.get(n.id)?.right)
                .flatMap(n => {
                    const node = used.get(n.id) ?? { left: false, right: false };
                    return [
                        ...(!node.left ? [{ ...n, connectable, side: 'left' }] : []),
                        ...(!node.right ? [{ ...n, connectable, side: 'right' }] : []),
                    ] as LayoutAnchor[]
                });
            break;
        case 'support':
            if (connectTo !== 'nodes') break;
            const withSupport = layout.supports.map(s => s.nodeId);
            anchors = layout.nodes
                .filter(n => !withSupport.includes(n.id))
                .map(n => ({ ...n, connectable }))
            break;
        case 'force':
            if (connectTo !== 'nodes') break;
            const withForces = new Map<string, { left: boolean, right: boolean }>();
            layout.forces.forEach(f => {
                const node = withForces.get(f.nodeId) ?? { left: false, right: false };
                withForces.set(f.nodeId, { ...node, ...(f.value > 0 ? { right: true } : { left: true }) });
            })
            anchors = layout.nodes
                .filter(n => !withForces.get(n.id)?.left || !withForces.get(n.id)?.right)
                .flatMap(n => {
                    const node = withForces.get(n.id) ?? { left: false, right: false };
                    return [
                        ...(!node.left ? [{ ...n, connectable, side: 'left' }] : []),
                        ...(!node.right ? [{ ...n, connectable, side: 'right' }] : []),
                    ] as LayoutAnchor[]
                })
            break;
        case 'distributedLoad':
            if (connectTo !== 'bars') break;
            const withDistributed = layout.distributedLoads.map(s => s.barId);
            anchors = layout.bars
                .filter(b => !withDistributed.includes(b.id))
                .map(n => ({ ...n, connectable }))
    }
    cache.set(key, anchors);
    return anchors;
}

/**
 *  Находит ближайший якорь для конкретного элемента
 *  @param layout - модель данных для редактора
 *  @param world - ссылка на холст редактора (любой из 3-ех)
 *  @param clientX - текущая X позиция мыши
 *  @param clientY - текущая Y позиция мыши
 *  @param connectTo - с каким элементом ищем точку привязки
 *  @param connectable - для какого элемента ищем точку привязки
 *  @param maxDistance - максимальная дальность привязки
 */
export const getNearestAnchor = (
    layout: LayoutModel,
    world: SVGGraphicsElement | null,
    clientX: number,
    clientY: number,
    connectTo: ConnectTo,
    connectable: LayoutElementType,
    maxDistance: number = EDITOR_CONFIG.snapping.maxDistance
): LayoutAnchor | null => {
    if (!world || layout[connectTo].length === 0) return null;
    const matrix = world?.getScreenCTM();
    if (!matrix) return null;

    const elements: LayoutAnchor[] = getAnchors(layout, connectTo, connectable);

    let nearest: LayoutAnchor | null = null;
    let minDistance = maxDistance;
    for (const element of elements) {
        const point = new DOMPoint((element.x2 + element.x1) / 2, element.y).matrixTransform(matrix)
        const distance = Math.hypot(clientX - point.x, clientY - point.y);

        if (element.x1 === element.x2 && distance < minDistance) {
            const side = point.x >= clientX ? 'left' : 'right';
            if (element.side) {
                if (element.side !== side) continue;
                minDistance = distance;
                nearest = { ...element, connectable, side }
                continue;
            }
            minDistance = distance;
            nearest = { ...element, connectable }
            continue;
        }

        if (distance < minDistance) {
            minDistance = distance;
            nearest = {
                ...element, connectable,
                side: element.side ?? (clientX - point.x >= 0 ? 'right' : 'left')
            };
        }
    }
    return nearest;
}