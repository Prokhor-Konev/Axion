import { ProjectsApi } from '@api/projects-api';
import { ProjectCreateDTO, ProjectDTO, ProjectUpdateDTO } from '@api/projects-api/types';

import { createStoreHook } from './create-store-hook';


export const useProjectsStore = createStoreHook<{
    projects: ProjectDTO[];
    currentProject: ProjectDTO | null;
}>()(() => ({
    projects: [],
    currentProject: null
}), ({ set }, dispatch) => ({
    fetch: async () => {
        const response = await ProjectsApi.fetch();
        if (response.success) {
            set({ projects: response.data.projects });
            if (response.warnings) dispatch.warnings(response.warnings);
        } else dispatch.errors(response.error);
    },
    get: async (id: string) => {
        const response = await ProjectsApi.get(id);
        if (response.success) {
            set({ projects: [] });
            if (response.warnings) dispatch.warnings(response.warnings);
        } else dispatch.errors(response.error);
    },
    create: async (params: ProjectCreateDTO) => {
        const response = await ProjectsApi.create(params);
        if (response.success) {
            set(state => ({ projects: state.projects.concat(response.data.project) }));
            if (response.warnings) dispatch.warnings(response.warnings);
        } else dispatch.errors(response.error);
    },
    updateMeta: async (params: ProjectUpdateDTO) => {
        const response = await ProjectsApi.update(params);
        if (response.success) {
            set({ projects: [] });
            if (response.warnings) dispatch.warnings(response.warnings);
        } else dispatch.errors(response.error);
    },
    delete: async (id: string) => {
        const response = await ProjectsApi.delete(id);
        if (response.success) {
            set(state => ({ projects: state.projects.filter(p => p.id !== id) }));
            if (response.warnings) dispatch.warnings(response.warnings);
        } else dispatch.errors(response.error);
    }
}));

export type ProjectsState = ReturnType<typeof useProjectsStore.getState>