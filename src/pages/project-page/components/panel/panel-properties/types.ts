import {
    StructureBar, StructureDistributedLoad, StructureForce, StructureNode, StructureSupport
} from '@api/projects-api/types';


export type PropertyElementMap = {
    node: StructureNode;
    bar: StructureBar;
    support: StructureSupport;
    force: StructureForce;
    distributedLoad: StructureDistributedLoad;
};

export type SelectedElement = {
    type: keyof PropertyElementMap;
    id: string;
};

type ReadonlyProperty =
    | {
        kind: 'readonly';
        elementType: 'node';
        element: StructureNode;
        label: string;
        value: string | number;
    }
    | {
        kind: 'readonly';
        elementType: 'bar';
        element: StructureBar;
        label: string;
        value: string | number;
    };

export type NumberProperty =
    | {
        kind: 'number';
        innerText: string;
        elementType: 'bar';
        element: StructureBar;
        label: string;
        field: 'length' | 'area' | 'elastic' | 'stress';
        value: number;
        step: number;
        min: number;
        max?: number;
        invalid: (value: number) => boolean;
        invalidText: string;
    }
    | {
        kind: 'number';
        innerText: string;
        elementType: 'force';
        element: StructureForce;
        label: string;
        field: 'value';
        value: number;
        step: number;
        min: number;
        max?: number;
        invalid: (value: number) => boolean;
        invalidText: string;
    }
    | {
        kind: 'number';
        innerText: string;
        elementType: 'distributedLoad';
        element: StructureDistributedLoad;
        label: string;
        field: 'value';
        value: number;
        step: number;
        min: number;
        max?: number;
        invalid: (value: number) => boolean;
        invalidText: string;
    };

export type DirectionProperty =
    | {
        kind: 'direction';
        elementType: 'force';
        element: StructureForce;
        label: string;
        value: number;
        directions: {
            left: boolean;
            right: boolean;
        };
    }
    | {
        kind: 'direction';
        elementType: 'distributedLoad';
        element: StructureDistributedLoad;
        label: string;
        value: number;
        directions: {
            left: boolean;
            right: boolean;
        };
    };

export type ElementProperty =
    | ReadonlyProperty
    | NumberProperty
    | DirectionProperty;

export type PropertyDrafts = Record<string, number>;
export type PropertyErrors = Record<string, string>;