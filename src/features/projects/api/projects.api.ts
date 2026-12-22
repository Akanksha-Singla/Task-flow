import { apiRequest } from '@/config/api-client'
import { newId } from '@/shared/lib/id'
import type { Project } from '../types/project.types'
import type { ProjectFormValues } from '../schemas/project.schema'

/** The only file in the projects feature that knows endpoint URLs. No React in here. */
export const projectsApi = {
  getAll: () => apiRequest<Project[]>('/projects'),

  getById: (id: string) => apiRequest<Project>(`/projects/${encodeURIComponent(id)}`),

  create: (values: ProjectFormValues) =>
    apiRequest<Project>('/projects', {
      method: 'POST',
      body: { ...values, id: newId('p'), createdAt: new Date().toISOString() },
    }),

  update: (id: string, values: ProjectFormValues) =>
    apiRequest<Project>(`/projects/${encodeURIComponent(id)}`, { method: 'PATCH', body: values }),

  /** `_dependent` is a JSON Server option: deleting a project also deletes its tasks and activity entries (matched by projectId). */
  remove: (id: string) =>
    apiRequest<Record<string, never>>(`/projects/${encodeURIComponent(id)}?_dependent=tasks&_dependent=activities`, { method: 'DELETE' }),
}
