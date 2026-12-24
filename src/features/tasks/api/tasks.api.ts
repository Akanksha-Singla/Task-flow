import { apiRequest, apiRequestPage, type Page } from '@/config/api-client'
import { newId } from '@/shared/lib/id'
import { PRIORITY_RANK, type Task } from '../types/task.types'
import type { TaskFormValues } from '../schemas/task.schema'
import { PAGE_SIZE, SORT_FIELD_TO_COLUMN, type TaskFilters } from '../utils/taskFilters'

/** Form values plus the fields the server record needs but the form never shows. */
function withDerivedFields(values: TaskFormValues) {
  return { ...values, priorityRank: PRIORITY_RANK[values.priority], updatedAt: new Date().toISOString() }
}

/**
 * Filters -> JSON Server query string. The server does the work, so only one page travels over the network.
 *   title_like=x      case-insensitive "contains" on title
 *   projectId=a&projectId=b   repeated key means OR
 *   _sort / _order    sorting      _page / _limit    pagination (total comes back in X-Total-Count)
 */
function buildTaskQuery(filters: TaskFilters, projectIds: string[]): string {
  const params = new URLSearchParams()
  if (filters.search) params.set('title_like', filters.search)
  if (filters.status) params.set('status', filters.status)
  if (filters.priority) params.set('priority', filters.priority)
  if (filters.assigneeId) params.set('assigneeId', filters.assigneeId)
  projectIds.forEach((id) => params.append('projectId', id))
  params.set('_sort', SORT_FIELD_TO_COLUMN[filters.sort])
  params.set('_order', filters.order)
  params.set('_page', String(filters.page))
  params.set('_limit', String(PAGE_SIZE))
  return params.toString()
}

export const tasksApi = {
  getPage: (filters: TaskFilters, projectIds: string[]): Promise<Page<Task>> =>
    apiRequestPage<Task>(`/tasks?${buildTaskQuery(filters, projectIds)}`),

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
