import { transport } from '@api/transport';

import { ProjectCreateDTO, ProjectDTO, ProjectUpdateDTO } from './types';


export const ProjectsApi = {
    fetch: () => transport.execute<{ projects: ProjectDTO[] }>('files.projects/fetch'),
    get: (id: string) => transport.execute<{ project: ProjectDTO }>('files.projects/get', { id }),
    create: (params: ProjectCreateDTO) => transport.execute('files.projects/create', { ...params }),
    update: (params: ProjectUpdateDTO) => transport.execute('files.projects/update', { ...params }),
    delete: (id: string) => transport.execute<{ deleted: boolean }>('files.projects/delete', { id })
}