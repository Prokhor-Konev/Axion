import { ProjectsApi } from '@api/projects-api';
import {
    CalculateProjectResponse, ProjectCreateDTO, ProjectDTO, ProjectModelUpdateDTO, ProjectUpdateDTO
} from '@api/projects-api/types';

import { createStoreHook } from './create-store-hook';
import { dispatchErrors, dispatchWarnings } from './toasts.store';


export const useProjectsStore = createStoreHook<{
    projects: ProjectDTO[];
    currentProject: ProjectDTO | null;
}>()(() => ({
    projects: [],
    currentProject: null
}), ({ set }) => ({
    fetch: async () => {
        const response = await ProjectsApi.fetch();
        if (response.success) {
            set({ projects: response.data.projects });
            if (response.warnings) dispatchWarnings(response.warnings);
        } else dispatchErrors(response.error);
    },
    get: async (id: string) => {
        const response = await ProjectsApi.get(id);
        if (response.success) {
            set({ currentProject: response.data.project });
            if (response.warnings) dispatchWarnings(response.warnings);
        } else dispatchErrors(response.error);
    },
    create: async (params: ProjectCreateDTO) => {
        const response = await ProjectsApi.create(params);
        if (response.success) {
            set(state => ({ projects: state.projects.concat(response.data.project) }));
            if (response.warnings) dispatchWarnings(response.warnings);
        } else dispatchErrors(response.error);
    },
    updateMeta: async (params: ProjectUpdateDTO) => {
        const response = await ProjectsApi.update(params);
        if (response.success) {
            set(state => ({
                projects: state.projects.map(p => p.id === params.id
                    ? { ...p, name: params.name ?? p.name, previewUrl: params.previewData ?? p.previewData }
                    : { ...p }
                ),
                currentProject: state.currentProject?.id === params.id
                    ? {
                        ...state.currentProject,
                        name: params.name ?? state.currentProject,
                        previewUrl: params.previewData ?? state.currentProject.previewData
                    } as ProjectDTO
                    : state.currentProject
            }));
            if (response.warnings) dispatchWarnings(response.warnings);
        } else dispatchErrors(response.error);
    },
    delete: async (id: string) => {
        const response = await ProjectsApi.delete(id);
        if (response.success) {
            set(state => ({ projects: state.projects.filter(p => p.id !== id) }));
            if (response.warnings) dispatchWarnings(response.warnings);
        } else dispatchErrors(response.error);
    },
    updateModel: async (params: ProjectModelUpdateDTO) => {
        const response = await ProjectsApi.updateModel(params);
        if (response.success) {
            set(state => ({
                currentProject: state.currentProject?.id === params.id
                    ? { ...state.currentProject, ...response.data.project }
                    : state.currentProject,
                projects: state.projects.map(p => p.id === params.id
                    ? { ...p, ...response.data.project }
                    : p
                ),
            }));
            if (response.warnings) dispatchWarnings(response.warnings);
        } else dispatchErrors(response.error);
    },
    calculate: async (params: CalculateProjectResponse) => {
        const response = await ProjectsApi.calculate(params);
        if (response.success) {
            set(state => ({
                currentProject: state.currentProject?.id === params.id
                    ? { ...state.currentProject, ...response.data.project }
                    : state.currentProject,
                projects: state.projects.map(p => p.id === params.id
                    ? { ...p, ...response.data.project }
                    : p
                )
            }))
            if (response.warnings) dispatchWarnings(response.warnings);
        } else dispatchErrors(response.error);
        return response.success;
    }
}));

export type ProjectsState = ReturnType<typeof useProjectsStore.getState>