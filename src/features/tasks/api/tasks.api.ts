import { apiRequest } from '@/config/api-client'
import { newId } from '@/shared/lib/id'
import { PRIORITY_RANK, type Task } from '../types/task.types'
import type { TaskFormValues } from '../schemas/task.schema'

/** Form values plus the fields the server record needs but the form never shows. */
function withDerivedFields(values: TaskFormValues) {
  return { ...values, priorityRank: PRIORITY_RANK[values.priority], updatedAt: new Date().toISOString() }
}

export const tasksApi = {
  getAll: () => apiRequest<Task[]>('/tasks'),
  getByProject: (projectId: string) => apiRequest<Task[]>(`/tasks?projectId=${encodeURIComponent(projectId)}`),

  create: (values: TaskFormValues) =>
    apiRequest<Task>('/tasks', {
      method: 'POST',
      body: { ...withDerivedFields(values), id: newId('t'), createdAt: new Date().toISOString() },
    }),

  update: (id: string, values: TaskFormValues) =>
    apiRequest<Task>(`/tasks/${encodeURIComponent(id)}`, { method: 'PATCH', body: withDerivedFields(values) }),

  remove: (id: string) => apiRequest<Record<string, never>>(`/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' }),
}
