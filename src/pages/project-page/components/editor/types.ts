import React from 'react';

import {
    StructureBar, StructureDistributedLoad, StructureForce, StructureModel, StructureNode,
    StructureSupport
} from '@api/projects-api/types';
import { AvailableIcons } from '@icons/icons-config';


export enum EditorTool {
    SELECT = 'select',
    BAR = 'bar',
    SUPPORT = 'support',
    FORCE = 'force',
    DISTRIBUTED_LOAD = 'distributed-load',
    DIVIDE = 'divide',
    DELETE = 'delete'
}

export interface EditorToolItem {
    type: EditorTool;
    label: string;
    shortcut?: string;
    iconType: AvailableIcons;
}

export type EditorViewport = {
    scale: number;
    offsetX: number;
};

export type EditorLayerProps = {
    width: number;
    height: number;
    viewBox: string;
    viewport: EditorViewport;
}

export interface LayoutCoordinates {
    x1: number;
    x2: number;
    y: number;
}

export type LayoutNode = LayoutCoordinates & StructureNode;

export type LayoutBar = LayoutCoordinates & StructureBar;

export type LayoutSupport = LayoutCoordinates & StructureSupport;

export type LayoutForce = LayoutCoordinates & StructureForce;

export type LayoutDistributedLoad = LayoutCoordinates & StructureDistributedLoad;

export interface LayoutModel {
    nodes: LayoutNode[];
    bars: LayoutBar[];
    supports: LayoutSupport[];
    forces: LayoutForce[];
    distributedLoads: LayoutDistributedLoad[];
    axisY: number;
}

export type LayoutElementType = 'node' | 'bar' | 'support' | 'force' | 'distributedLoad';

export interface LayoutAnchor {
    id: string;
    connectable: LayoutElementType;
    x1: number;
    x2: number;
    y: number;
    side?: 'left' | 'right';
}

export type ElementProps<T> = {
    /** Данные элемента */
    data: T;
    /** Является ли элемент предпросмотром */
    preview?: boolean;
}

export type ElementInteractionProps<T> = {
    /** Данные элемента */
    data: T;
    /** Событие при нажатии на элемент */
    onSelect: (props: ElementInteractionSelectProps) => void;
    /** События при наведении мыши */
    onHoverAction: (props: ElementInteractionHoverProps) => void;
}

export type ElementInteractionSelectProps = {
    id: string;
    type: LayoutElementType;
    e: React.MouseEvent<SVGElement>;
}

export type ElementInteractionHoverProps = {
    id: string;
    type: LayoutElementType;
    action: 'enter' | 'leave';
}

export type DeleteTarget = {
    id: string;
    type: LayoutElementType;
}

export type DeleteVariant = 'merge-bars' | 'merge-nodes';

export type DeleteChoises = {
    variant?: DeleteVariant
}

export type ElementsToDelete = {
    [K in keyof StructureModel as `deleted${Capitalize<string & K>}`]: StructureModel[K]
}

export type DivideMode = 'divide' | 'keep';

export type DivideChoices = {
    count: number;
    length: DivideMode;
    area: DivideMode;
    elastic: DivideMode;
    stress: DivideMode;
}