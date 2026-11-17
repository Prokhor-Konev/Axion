import { transport } from '@api/transport';

import { ProjectCreateDTO, ProjectDTO, ProjectUpdateDTO } from './types';


export const ProjectsApi = {
    fetch: () => transport.execute<{ projects: ProjectDTO[] }>('projects.fetch'),
    get: (id: string) => transport.execute<{ project: ProjectDTO }>('projects.get', { id }),
    create: (params: ProjectCreateDTO) => transport.execute<{ project: ProjectDTO }>('projects.create', { ...params }),
    update: (params: ProjectUpdateDTO) => transport.execute<{ project: ProjectDTO }>('projects.update', { ...params }),
    delete: (id: string) => transport.execute<{ deleted: boolean }>('projects.delete', { id })
}