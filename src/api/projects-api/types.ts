export interface ProjectDTO {
    id: string;
    name: string;
    previewUrl: string | null;
    settings: ProjectSettingsDTO | null;
    createdAt: string;
    updatedAt: string;
    model: ProjectModelDTO | null;
    results: ProjectResultsDTO | null;
};

export interface ProjectSettingsDTO { };

export interface ProjectModelDTO { };

export interface ProjectResultsDTO { };

export interface ProjectCreateDTO {
    name?: string;
}

export type ProjectUpdateDTO = ProjectCreateDTO & {
    id: string;
    previewUrl?: string;
}