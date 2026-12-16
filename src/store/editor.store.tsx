import { v4 } from 'uuid';

import {
    StructureBar, StructureDistributedLoad, StructureForce, StructureModel, StructureNode,
    StructureSupport
} from '@api/projects-api/types';
import {
    DeleteModalContent
} from '@pages/project-page/components/editor/components/delete-modal-content';
import {
    DivideModalContent
} from '@pages/project-page/components/editor/components/divide-modal-content';
import { EDITOR_CONFIG } from '@pages/project-page/components/editor/config';
import {
    DeleteChoises, DeleteTarget, DeleteVariant, DivideChoices, DivideMode, ElementsToDelete,
    LayoutAnchor
} from '@pages/project-page/components/editor/types';
import { defineWord } from '@src/utils/define';

import { createStoreHook } from './create-store-hook';
import { useModalsStore } from './modals.store';


export type NewStructureBar = Omit<StructureBar, 'id' | 'startNodeId' | 'endNodeId' | 'number'>;

export interface StructureElementMap {
    bar: StructureBar;
    support: StructureSupport;
    force: StructureForce;
    distributedLoad: StructureDistributedLoad;
}

export type SelectedElement =
    | { type: 'bar'; id: string; }
    | { type: 'node'; id: string; }
    | { type: 'support'; id: string; }
    | { type: 'force'; id: string; }
    | { type: 'distributedLoad'; id: string; }
    | null;

export type StructureElementType = keyof StructureElementMap;

export type AddElementPayload = {
    [T in StructureElementType]: {
        type: T;
        params: Omit<StructureElementMap[T], 'id'>;
    }
}[StructureElementType];

type DeleteResult = { edge: true; allClean: boolean } & ElementsToDelete | { edge: false };

type UpdateElementFieldPayload =
    | {
        type: 'bar';
        id: string;
        field: 'length' | 'area' | 'elastic' | 'stress';
        value: number;
    }
    | {
        type: 'force' | 'distributedLoad';
        id: string;
        field: 'value';
        value: number;
    };

type UpdateElementField = (payload: UpdateElementFieldPayload) => void;

export const isStructureBar = (v: Object): v is StructureBar => (
    typeof v === 'object' && 'length' in v && 'startNodeId' in v && 'endNodeId' in v
)
export const isStructureNode = (v: Object): v is StructureNode => (
    typeof v === 'object' && 'x' in v && 'number' in v && typeof v.x === 'number'
)
export const isStructureSupport = (v: Object): v is StructureSupport => (
    typeof v === 'object' && 'id' in v && 'nodeId' in v && Object.keys(v).length === 2
)
export const isStructureForce = (v: Object): v is StructureForce => (
    typeof v === 'object' && 'id' in v && 'nodeId' in v && 'value' in v && Object.keys(v).length === 3
)
export const isStructureDistributedLoad = (v: Object): v is StructureDistributedLoad => (
    typeof v === 'object' && 'id' in v && 'barId' in v && 'value' in v && Object.keys(v).length === 3
)

const normalizeModel = (model: StructureModel): StructureModel | null => {
    const nodes = [...model.nodes].sort((a, b) => a.x - b.x);
    const bars = [...model.bars];

    if (bars.length !== Math.max(0, nodes.length - 1)) return null;

    let x = 0;

    const normalizedNodes: StructureNode[] = nodes.map((node, i) => {
        if (i > 0) {
            const prev = nodes[i - 1];
            const bar = bars.find(b =>
                (b.startNodeId === prev.id && b.endNodeId === node.id)
                || (b.endNodeId === node.id && b.startNodeId === prev.id)
            )
            if (!bar || bar.length < 0) throw new Error('Нарушена связность конструкции');

            x += bar.length;
        }
        return { ...node, x, number: i + 1 }
    })

    const nodeOrder = new Map(normalizedNodes.map((n, i) => [n.id, i]));

    const normalizedBars = bars
        .map(b => {
            const startOrder = nodeOrder.get(b.startNodeId);
            const endOrder = nodeOrder.get(b.endNodeId);

            if (startOrder === undefined || endOrder === undefined) return null;

            return startOrder < endOrder
                ? b
                : { ...b, startNodeId: b.endNodeId, endNodeId: b.startNodeId }
        })
        .filter((b): b is StructureBar => b !== null)
        .sort((a, b) => nodeOrder.get(a.startNodeId)! - nodeOrder.get(b.startNodeId)!)
        .map((b, i) => ({ ...b, number: i + 1 }));

    return { ...model, nodes: normalizedNodes, bars: normalizedBars };
}

const emptyElementsToDelete: ElementsToDelete = {
    deletedDistributedLoads: [],
    deletedForces: [],
    deletedNodes: [],
    deletedSupports: [],
    deletedBars: []
};

/** Возвращает стержни, подключённые к узлу, слева направо. */
const getNodeBars = (id: string, model: StructureModel) => (
    model.bars.filter(b => b.startNodeId === id || b.endNodeId === id).sort((a, b) => {
        const aNode = model.nodes.find(n => n.id === (a.startNodeId === id ? a.endNodeId : a.startNodeId));
        const bNode = model.nodes.find(n => n.id === (b.startNodeId === id ? b.endNodeId : b.startNodeId));
        return (aNode?.x ?? 0) - (bNode?.x ?? 0);
    })
);

/** Удаление крайнего стержня. */
const deleteLikeEdgeBar = (id: string, model: StructureModel): DeleteResult => {
    const bar = model.bars.find(b => b.id === id);
    if (!bar) return { edge: false };

    const barNodes = [bar.startNodeId, bar.endNodeId]
        .map(nodeId => model.nodes.find(n => n.id === nodeId))
        .filter(node => !!node)
        .sort((a, b) => a.x - b.x);

    if (barNodes.length !== 2) return { edge: false };

    const connectedCount = barNodes.map(node => getNodeBars(node.id, model).length);

    if (connectedCount[0] === 1 && connectedCount[1] === 1) return {
        edge: true, allClean: true, ...emptyElementsToDelete
    };

    const freeIndex = connectedCount.findIndex(count => count === 1);
    if (freeIndex === -1) return { edge: false };

    const result: ElementsToDelete = {
        deletedNodes: [barNodes[freeIndex]],
        deletedBars: [bar],
        deletedSupports: model.supports.filter(s => s.nodeId === barNodes[freeIndex].id),
        deletedForces: model.forces.filter(f => f.nodeId === barNodes[freeIndex].id),
        deletedDistributedLoads: model.distributedLoads.filter(d => d.barId === bar.id)
    };

    return {
        edge: true, ...result,
        allClean: result.deletedSupports.length === model.supports.length
    };
};

/** Удаление крайнего узла. */
const deleteLikeEdgeNode = (id: string, model: StructureModel): DeleteResult => {
    const node = model.nodes.find(n => n.id === id);
    if (!node) return { edge: false };

    const connectedBars = getNodeBars(id, model);
    if (connectedBars.length !== 1) return { edge: false };

    const result: ElementsToDelete = {
        deletedNodes: [node],
        deletedBars: [connectedBars[0]],
        deletedSupports: model.supports.filter(s => s.nodeId === id),
        deletedForces: model.forces.filter(f => f.nodeId === id),
        deletedDistributedLoads: model.distributedLoads.filter(d => d.barId === connectedBars[0].id)
    };

    return {
        edge: true, ...result,
        allClean: model.nodes.length === 1 || result.deletedSupports.length === model.supports.length
    };
};

/** Формирует описание каскадного удаления. */
const getDeleteCountDescription = (elements: ElementsToDelete) => {
    const deletedList: [number, [string, string, string]][] = [
        [elements.deletedBars.length, ['стержень', 'стержня', 'стержней']],
        [elements.deletedNodes.length, ['узел', 'узла', 'узлов']],
        [elements.deletedSupports.length, ['опора', 'опоры', 'опор']],
        [elements.deletedForces.length, ['продольная сила', 'продольные силы', 'продольных сил']],
        [elements.deletedDistributedLoads.length, ['распределённая нагрузка', 'распределённые нагрузки', 'распределённых нагрузок']]
    ];

    return <>
        <div>Данное действие приведёт к удалению нескольких объектов.</div>
        <div>Будут удалены:
            <div style={{ marginLeft: 16 }}>
                {deletedList.map(([count, forms], i) => !count
                    ? null
                    : <div key={i}>
                        <b style={{ color: 'var(--danger)' }}>{count}</b>{' '}{defineWord(count, forms)}
                    </div>
                )}
            </div>
        </div>
    </>
};

/** Удаляет элементы по общему списку ID. */
const removeElementsByIds = (model: StructureModel, ids: string[]): StructureModel => {
    const idSet = new Set(ids);
    return {
        id: model.id,
        nodes: model.nodes.filter(e => !idSet.has(e.id)),
        bars: model.bars.filter(e => !idSet.has(e.id)),
        supports: model.supports.filter(e => !idSet.has(e.id)),
        forces: model.forces.filter(e => !idSet.has(e.id)),
        distributedLoads: model.distributedLoads.filter(e => !idSet.has(e.id))
    };
};

/** Объединяет два узла */
const mergeNodeReferences = (model: StructureModel, leftNode: StructureNode, rightNode: StructureNode): StructureModel => {
    const leftSupports = model.supports.filter(s => s.nodeId === leftNode.id);
    const rightSupports = model.supports.filter(s => s.nodeId === rightNode.id);

    const support = leftSupports[0] ?? rightSupports[0];

    const leftForces = model.forces.filter(force => force.nodeId === leftNode.id);
    const rightForces = model.forces.filter(force => force.nodeId === rightNode.id);

    const mergedForces = [...leftForces];

    rightForces.forEach(force => {
        const hasSameDirection = mergedForces.some(existing => Math.sign(existing.value) === Math.sign(force.value));
        if (!hasSameDirection) mergedForces.push({ ...force, nodeId: leftNode.id });
    });

    const forces = [
        ...model.forces.filter(force => force.nodeId !== leftNode.id && force.nodeId !== rightNode.id),
        ...mergedForces
    ];

    return {
        ...model,
        nodes: model.nodes.filter(n => n.id !== rightNode.id),
        bars: model.bars.map(bar => ({
            ...bar,
            startNodeId: bar.startNodeId === rightNode.id ? leftNode.id : bar.startNodeId,
            endNodeId: bar.endNodeId === rightNode.id ? leftNode.id : bar.endNodeId
        })),
        supports: [
            ...model.supports.filter(s => s.nodeId !== leftNode.id && s.nodeId !== rightNode.id),
            ...(support ? [{ ...support, nodeId: leftNode.id }] : [])
        ],
        forces
    };
};

/** Создаёт новый стержень из двух соседних. */
const mergeBars = (
    leftBar: StructureBar,
    rightBar: StructureBar,
    leftNode: StructureNode,
    rightNode: StructureNode
): StructureBar => ({
    id: v4(), number: 0, startNodeId: leftNode.id, endNodeId: rightNode.id,
    length: leftBar.length + rightBar.length,
    area: leftBar.area, elastic: leftBar.elastic, stress: leftBar.stress
});

/** Возвращает значение исходя из режима разделения */
const getDividedValue = (value: number, count: number, mode: DivideMode) => mode === 'divide'
    ? value / count
    : value;

/** Подразделяет стержень на n новых стержней */
const divideBar = (model: StructureModel, barId: string, choices: DivideChoices): StructureModel => {
    const { count } = choices;
    if (!Number.isInteger(count) || count < 2) throw new Error(
        'Количество стержней должно быть целым числом не меньше 2'
    );
    const barIndex = model.bars.findIndex(bar => bar.id === barId);
    if (barIndex === -1) throw new Error('Стержень не найден');

    const bar = model.bars[barIndex];
    const startNode = model.nodes.find(node => node.id === bar.startNodeId);
    const endNode = model.nodes.find(node => node.id === bar.endNodeId);

    if (!startNode || !endNode) throw new Error('Не удалось найти узлы стержня');

    const newNodes: StructureNode[] = Array.from({ length: count - 1 }, (_, i) => ({
        id: v4(),
        x: startNode.x + (endNode.x - startNode.x) * (i + 1) / count,
        number: 0
    }));

    const nodes = [startNode, ...newNodes, endNode];

    const newBars: StructureBar[] = Array.from(
        { length: count },
        (_, i) => ({
            ...bar,
            id: i === 0 ? bar.id : v4(),
            startNodeId: nodes[i].id,
            endNodeId: nodes[i + 1].id,
            length: getDividedValue(bar.length, count, choices.length),
            area: getDividedValue(bar.area, count, choices.area),
            elastic: getDividedValue(bar.elastic, count, choices.elastic),
            stress: getDividedValue(bar.stress, count, choices.stress)
        })
    );

    const sourceLoad = model.distributedLoads.find(load => load.barId === bar.id);

    const distributedLoads = [
        ...model.distributedLoads.filter(load => load.barId !== bar.id),
        ...(sourceLoad
            ? newBars.map((newBar, i) => ({ ...sourceLoad, id: i === 0 ? sourceLoad.id : v4(), barId: newBar.id }))
            : [])
    ];

    const updatedModel: StructureModel = {
        ...model,
        nodes: [...model.nodes, ...newNodes],
        bars: [
            ...model.bars.slice(0, barIndex),
            ...newBars,
            ...model.bars.slice(barIndex + 1)
        ],
        distributedLoads
    };

    const normalized = normalizeModel(updatedModel);

    if (!normalized) throw new Error('Не удалось нормализовать модель после разделения стержня');

    return normalized;
};

/** Объединяет распределённые нагрузки */
const mergeDistributedLoads = (
    loads: StructureDistributedLoad[],
    leftBar: StructureBar,
    rightBar: StructureBar,
    mergedBar: StructureBar
): StructureDistributedLoad[] => {
    const leftLoad = loads.find(load => load.barId === leftBar.id);
    return [
        ...loads.filter(load => load.barId !== leftBar.id && load.barId !== rightBar.id),
        ...(leftLoad ? [{ ...leftLoad, barId: mergedBar.id }] : [])
    ];

};

const createModelRevision = (model: Omit<StructureModel, 'id'>): StructureModel => ({
    ...model,
    id: v4()
})

export const useEditorStore = createStoreHook<{
    // Selected element
    selectedElement: SelectedElement;
    setSelectedElement: (element: SelectedElement) => void;

    // Hovered element
    hoveredElement: SelectedElement;
    setHoveredElement: (element: SelectedElement) => void;

    // Layout anchor
    layoutAnchor: LayoutAnchor | null;
    setLayoutAnchor: (anchor: LayoutAnchor | null) => void;

    // Model
    model: StructureModel;
    setModel: (newModel: StructureModel) => void;
    clearModel: () => void,
    empty: boolean;
    addElement: (params: AddElementPayload) => void;
    addBarAtNode: (nodeId: string, side: 'left' | 'right', params: NewStructureBar) => void;
    addInitialSupport: () => void;
    updateElementField: UpdateElementField;

    // Delete
    requestDelete: (target: DeleteTarget) => void;
    confirmDelete: (target: DeleteTarget, choises: DeleteChoises) => void;

    // Divide
    requestDivide: (barId: string) => void;
    confirmDivide: (barId: string, choices: DivideChoices) => void;

}>()((set, get) => ({
    // Selected Element
    selectedElement: null,
    setSelectedElement: selectedElement => set({ selectedElement }),

    // Hovered Element
    hoveredElement: null,
    setHoveredElement: hoveredElement => set({ hoveredElement }),

    // Layout Anchor
    layoutAnchor: null,
    setLayoutAnchor: layoutAnchor => set({ layoutAnchor }),

    // Model
    model: { id: '', bars: [], distributedLoads: [], forces: [], nodes: [], supports: [] },
    empty: true,
    setModel: newModel => set({
        model: newModel,
        empty: newModel.nodes.length === 0,
        hoveredElement: null,
        selectedElement: null,
        layoutAnchor: null
    }),
    clearModel: () => get().setModel(createModelRevision({
        bars: [], distributedLoads: [], forces: [], nodes: [], supports: []
    })),
    addElement: ({ type, params }) => set(state => {
        const model = state.model;
        switch (type) {
            case 'bar':
                const hasStart = model.nodes.some(node => node.id === params.startNodeId);
                const hasEnd = model.nodes.some(node => node.id === params.endNodeId);
                if (!hasStart || !hasEnd
                    || params.startNodeId === params.endNodeId
                    || params.length < 0
                ) return {};
                const bar: StructureBar = { ...params, id: v4(), number: 0 };
                const modelBar = normalizeModel({ ...model, bars: [...model.bars, bar] });
                return modelBar ? { model: createModelRevision(modelBar), empty: modelBar.nodes.length === 0 } : {};
            case 'support':
                const hasNode = model.nodes.some(n => n.id === params.nodeId);
                if (!hasNode) return {};
                const support: StructureSupport = { ...params, id: v4() }
                const modelSupport = normalizeModel({ ...model, supports: [...model.supports, support] });
                return modelSupport
                    ? { model: createModelRevision(modelSupport), empty: modelSupport.nodes.length === 0 }
                    : {}
            case 'force':
                const forceNode = model.nodes.some(n => n.id === params.nodeId);
                if (!forceNode || params.value === 0) return {};
                const force: StructureForce = { ...params, id: v4() }
                const modelForce = normalizeModel({ ...model, forces: [...model.forces, force] });
                return modelForce
                    ? { model: createModelRevision(modelForce), empty: modelForce.nodes.length === 0 }
                    : {}
            case 'distributedLoad':
                const distributedBar = model.bars.some(n => n.id === params.barId);
                if (!distributedBar || params.value === 0) return {};
                const distributedLoad: StructureDistributedLoad = { ...params, id: v4() }
                const modelDistributed = normalizeModel({
                    ...model,
                    distributedLoads: [...model.distributedLoads, distributedLoad]
                });
                return modelDistributed
                    ? { model: createModelRevision(modelDistributed), empty: modelDistributed.nodes.length === 0 }
                    : {}
        }
    }),
    addBarAtNode: (nodeId, side, params) => set(state => {
        const { model } = state;
        if (params.length < 0) return {};

        const nodes = [...model.nodes].sort((a, b) => a.x - b.x);
        const nodeIndex = nodes.findIndex(n => n.id === nodeId);
        if (nodeIndex === -1) return {};

        if ((side === 'left' && nodeIndex !== 0)
            || (side === 'right' && nodeIndex !== nodes.length - 1)
        ) return {}

        const anchor = nodes[nodeIndex];
        const newNode: StructureNode = {
            id: v4(),
            number: 0,
            x: anchor.x + (side === 'left' ? -params.length : params.length)
        }
        const newBar: StructureBar = {
            ...params,
            id: v4(),
            number: 0,
            startNodeId: side === 'left' ? newNode.id : anchor.id,
            endNodeId: side === 'left' ? anchor.id : newNode.id
        }
        const nextModel = normalizeModel({
            ...model,
            nodes: [...model.nodes, newNode],
            bars: [...model.bars, newBar]
        })

        return nextModel ? { model: createModelRevision(nextModel), empty: nextModel.nodes.length === 0 } : {};
    }),
    addInitialSupport: () => set(state => {
        if (state.model.nodes.length > 0) return {};
        const node: StructureNode = { id: v4(), x: 0, number: 1 };
        const support: StructureSupport = { id: v4(), nodeId: node.id };
        return { model: createModelRevision({ ...state.model, nodes: [node], supports: [support] }), empty: false };
    }),
    updateElementField: (payload) => set(state => {
        if (!state.model) return state;

        const { id, field, value } = payload;
        const model = state.model;

        if (payload.type === 'bar') {
            const index = model.bars.findIndex(element => element.id === id);
            if (index === -1) return state;

            const bars = [...model.bars];
            bars[index] = { ...bars[index], [field]: value };

            return { model: createModelRevision({ ...model, bars }) };
        }

        if (payload.type === 'force') {
            const index = model.forces.findIndex(element => element.id === id);
            if (index === -1) return state;

            const forces = [...model.forces];
            forces[index] = { ...forces[index], value };

            return { model: createModelRevision({ ...model, forces }) };
        }

        const index = model.distributedLoads.findIndex(element => element.id === id);
        if (index === -1) return state;

        const distributedLoads = [...model.distributedLoads];
        distributedLoads[index] = { ...distributedLoads[index], value };

        return { model: createModelRevision({ ...model, distributedLoads }) };
    }),

    // Delete
    requestDelete: target => {
        const { model, confirmDelete } = get();

        if (['force', 'distributedLoad'].includes(target.type)) return confirmDelete(target, {});

        if (target.type === 'support') {
            if (model.supports.length === 1) return useModalsStore.getState().openModal({
                title: 'Удаление конструкции',
                type: 'custom',
                icon: 'trash',
                description: 'Это последняя опора конструкции. Её удаление приведёт к полной очистке конструкции. Продолжить?',
                cancel: { title: 'Отмена' },
                submit: {
                    title: 'Очистить конструкцию',
                    onClick: get().clearModel
                }
            });
            return confirmDelete(target, {});
        }

        if (target.type === 'bar') {
            const edge = deleteLikeEdgeBar(target.id, model);
            if (!edge.edge) return confirmDelete(target, {});

            return useModalsStore.getState().openModal({
                title: edge.allClean ? 'Удаление конструкции' : 'Удаление стержня',
                type: 'custom',
                icon: 'trash',
                description: edge.allClean
                    ? 'Удаление единственного стержня приведёт к полной очистке конструкции. Продолжить?'
                    : getDeleteCountDescription(edge),
                cancel: { title: 'Отмена' },
                submit: {
                    title: edge.allClean ? 'Очистить конструкцию' : 'Удалить',
                    onClick: () => confirmDelete(target, {})
                }
            });
        }

        if (target.type === 'node') {
            const connectedBars = getNodeBars(target.id, model);
            if (connectedBars.length === 1) {
                const edge = deleteLikeEdgeNode(target.id, model);
                if (!edge.edge) return;
                return useModalsStore.getState().openModal({
                    title: edge.allClean ? 'Удаление конструкции' : 'Удаление узла',
                    type: 'custom',
                    icon: 'trash',
                    description: edge.allClean
                        ? 'Удаление этого узла приведёт к полной очистке конструкции. Продолжить?'
                        : getDeleteCountDescription(edge),
                    cancel: { title: 'Отмена' },
                    submit: {
                        title: edge.allClean ? 'Очистить конструкцию' : 'Удалить',
                        onClick: () => confirmDelete(target, {})
                    }
                });
            }

            if (connectedBars.length === 2) {
                let variant: DeleteVariant = 'merge-bars';
                return useModalsStore.getState().openModal({
                    title: 'Удаление узла',
                    type: 'custom',
                    icon: 'trash',
                    description: 'Выберите способ удаления центрального узла.',
                    content: <DeleteModalContent
                        variant={variant}
                        onChange={choices => {
                            variant = choices.variant ?? 'merge-bars';
                        }}
                    />,
                    cancel: { title: 'Отмена' },
                    submit: {
                        title: 'Удалить',
                        onClick: () => confirmDelete(target, { variant })
                    }
                });
            }

            if (connectedBars.length === 0 && model.nodes.length === 1) {
                useModalsStore.getState().openModal({
                    title: 'Удаление конструкции',
                    type: 'custom',
                    icon: 'trash',
                    description: 'Удаление единственного узла приведёт к полной очистке конструкции. Продолжить?',
                    cancel: { title: 'Отмена' },
                    submit: {
                        title: 'Очистить конструкцию',
                        onClick: get().clearModel
                    }
                });
            }
        }
    },

    confirmDelete: (target, choices) => set(state => {
        const { model, clearModel } = state;

        if (target.type === 'force') {
            const nextModel = { ...model, forces: model.forces.filter(f => f.id !== target.id) };
            return { model: createModelRevision(nextModel), empty: nextModel.nodes.length === 0 };
        }

        if (target.type === 'support') {
            if (model.supports.length === 1) {
                clearModel();
                return {}
            }

            const nextModel = { ...model, supports: model.supports.filter(s => s.id !== target.id) };

            return { model: createModelRevision(nextModel), empty: nextModel.nodes.length === 0 };
        }

        if (target.type === 'distributedLoad') {
            const nextModel = { ...model, distributedLoads: model.distributedLoads.filter(d => d.id !== target.id) };

            return { model: createModelRevision(nextModel), empty: nextModel.nodes.length === 0 };
        }

        let nextModel = model;

        if (target.type === 'bar') {
            const bar = model.bars.find(b => b.id === target.id);
            if (!bar) return {};
            const edge = deleteLikeEdgeBar(target.id, model);
            if (edge.edge) {
                if (edge.allClean) {
                    clearModel();
                    return {};
                }
                nextModel = removeElementsByIds(model, [
                    ...edge.deletedDistributedLoads, ...edge.deletedForces,
                    ...edge.deletedNodes, ...edge.deletedSupports, ...edge.deletedBars
                ].map(e => e.id));
            } else {
                const firstNode = model.nodes.find(n => n.id === bar.startNodeId);
                const secondNode = model.nodes.find(n => n.id === bar.endNodeId);

                if (!firstNode || !secondNode) return {};

                const [leftNode, rightNode] = [firstNode, secondNode].sort((a, b) => a.x - b.x);

                nextModel = mergeNodeReferences(removeElementsByIds(model, [
                    bar.id, ...model.distributedLoads.filter(d => d.barId === bar.id).map(d => d.id)
                ]), leftNode, rightNode);
            }
        }

        if (target.type === 'node') {
            const node = model.nodes.find(n => n.id === target.id);
            if (!node) return {};

            const connectedBars = getNodeBars(target.id, model);

            if (connectedBars.length === 1) {
                const edge = deleteLikeEdgeNode(target.id, model);
                if (!edge.edge) return {};

                if (edge.allClean) {
                    clearModel();
                    return {};
                }

                nextModel = removeElementsByIds(model, [
                    ...edge.deletedDistributedLoads,
                    ...edge.deletedForces,
                    ...edge.deletedNodes,
                    ...edge.deletedSupports,
                    ...edge.deletedBars
                ].map(e => e.id));
            }
            else if (connectedBars.length === 0 && model.nodes.length === 1) {
                clearModel();
                return {};
            }

            else if (connectedBars.length === 2) {
                const [leftBar, rightBar] = connectedBars;

                const leftNodeId = leftBar.startNodeId === node.id ? leftBar.endNodeId : leftBar.startNodeId;

                const rightNodeId = rightBar.startNodeId === node.id ? rightBar.endNodeId : rightBar.startNodeId;

                const firstNode = model.nodes.find(n => n.id === leftNodeId);
                const secondNode = model.nodes.find(n => n.id === rightNodeId);

                if (!firstNode || !secondNode) return {};

                const [leftNode, rightNode] = [firstNode, secondNode].sort((a, b) => a.x - b.x);

                nextModel = removeElementsByIds(model, [
                    node.id, ...[leftBar.id, rightBar.id],
                    ...model.distributedLoads.filter(d => [leftBar.id, rightBar.id].includes(d.barId)).map(d => d.id),
                    ...model.forces.filter(f => f.nodeId === node.id).map(f => f.id),
                    ...model.supports.filter(s => s.nodeId === node.id).map(s => s.id)
                ]);

                if (choices.variant === 'merge-nodes') {
                    nextModel = mergeNodeReferences(nextModel, leftNode, rightNode);
                } else {
                    const newBar = mergeBars(leftBar, rightBar, leftNode, rightNode);
                    const newLoads = mergeDistributedLoads(model.distributedLoads, leftBar, rightBar, newBar);

                    nextModel = {
                        ...nextModel,
                        bars: [...nextModel.bars, newBar],
                        distributedLoads: [...nextModel.distributedLoads, ...newLoads]
                    };
                }
            } else return {};
        }

        const normalizedModel = normalizeModel(nextModel);
        if (!normalizedModel) return {};

        return { model: createModelRevision(normalizedModel), empty: normalizedModel.nodes.length === 0 };
    }),
    requestDivide: barId => {
        const bar = get().model.bars.find(item => item.id === barId);

        if (!bar) return;

        let choices = { ...EDITOR_CONFIG.defaults.divideChoices };

        useModalsStore.getState().openModal({
            type: 'custom',
            icon: 'divide',
            title: 'Разделение стержня',
            content: <DivideModalContent
                choices={choices}
                onChange={updated => choices = updated}
            />,
            cancel: { title: 'Отмена' },
            submit: {
                title: 'Разделить',
                onClick: () => {
                    if (!Number.isSafeInteger(choices.count) || choices.count < 2) return;
                    get().confirmDivide(barId, choices);
                }
            }
        });

    },
    confirmDivide: (barId, choices) => set({
        model: createModelRevision(divideBar(get().model, barId, choices)),
        selectedElement: null,
        hoveredElement: null,
        layoutAnchor: null,
        empty: false
    })
}), () => ({}));