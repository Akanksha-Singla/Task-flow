import { apiRequest } from '@/config/api-client'
import type { Task } from '../types/task.types'

export const tasksApi = {
  getAll: () => apiRequest<Task[]>('/tasks'),
  getByProject: (projectId: string) => apiRequest<Task[]>(`/tasks?projectId=${encodeURIComponent(projectId)}`),
}
