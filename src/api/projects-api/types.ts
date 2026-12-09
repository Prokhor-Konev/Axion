export interface ProjectDTO {
    id: string;
    name: string;
    previewUrl: string | null;
    settings: ProjectSettingsDTO | null;
    createdAt: string;
    updatedAt: string;
    model: StructureModel;
    results: ProjectResultsDTO | null;
};

export interface ProjectSettingsDTO { };

export interface StructureModel {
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

export interface ProjectResultsDTO { };

export interface ProjectCreateDTO {
    name?: string;
}

export type ProjectUpdateDTO = ProjectCreateDTO & {
    id: string;
    previewUrl?: string;
}
