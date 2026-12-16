export interface ProjectDTO {
    id: string;
    name: string;
    previewData: string | null;
    settings: ProjectSettingsDTO | null;
    createdAt: string;
    updatedAt: string;
    model: StructureModel;
    results: CalculatedResult | null;
};

export interface ProjectSettingsDTO { };

export interface ProjectModelUpdateDTO {
    id: string;
    model: StructureModel;
}

export type CalculateProjectResponse = Pick<ProjectDTO, 'model' | 'id'>;

export interface CalculatedResult {
    modelId: string;
    bars: CalculatedBar[];
    nodes: CalculatedNode[];
}

export interface CalculatedBar {
    barId: string;
    nx: Polynomial;
    sigmaX: Polynomial;
    ux: Polynomial;
}

export interface CalculatedNode {
    nodeId: string;
    ux: number;
}

export interface Polynomial {
    /** Коэффициенты полинома: `a0 + a1*x + a2*x^2`
     *  @example { coefficients: [a0, a1, a2] };
     */
    coefficients: [number, number, number];
}

export interface StructureModel {
    id: string;
    nodes: StructureNode[];
    bars: StructureBar[];
    supports: StructureSupport[];
    forces: StructureForce[];
    distributedLoads: StructureDistributedLoad[];
};

export interface StructureNode {
    id: string;
    x: number;
    number: number;
}

export interface StructureBar {
    id: string;
    startNodeId: string;
    endNodeId: string;
    number: number;
    length: number;
    area: number;
    elastic: number;
    stress: number;
}

export interface StructureSupport {
    id: string;
    nodeId: string;
}

export interface StructureForce {
    id: string;
    nodeId: string;
    value: number;
}

export interface StructureDistributedLoad {
    id: string;
    barId: string;
    value: number;
}

export interface ProjectCreateDTO {
    name?: string;
}

export type ProjectUpdateDTO = ProjectCreateDTO & {
    id: string;
    previewData?: string;
}
