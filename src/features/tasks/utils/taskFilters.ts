import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskPriority,
  type TaskStatus,
} from '../types/task.types'

export const PAGE_SIZE = 8

export const SORT_FIELDS = ['dueDate', 'priority', 'title', 'newest'] as const
export type SortField = (typeof SORT_FIELDS)[number]
export type SortOrder = 'asc' | 'desc'

export const SORT_LABEL: Record<SortField, string> = {
  dueDate: 'Due date',
  priority: 'Priority',
  title: 'Title',
  newest: 'Newest',
}

/** Which JSON Server field each sort option uses. Priority sorts on the numeric rank, not the text. */
export const SORT_FIELD_TO_COLUMN: Record<SortField, string> = {
  dueDate: 'dueDate',
  priority: 'priorityRank',
  title: 'title',
  newest: 'createdAt',
}

export interface TaskFilters {
  search: string
  status: TaskStatus | ''
  priority: TaskPriority | ''
  assigneeId: string
  projectId: string
  sort: SortField
  order: SortOrder
  page: number
}

export const DEFAULT_FILTERS: TaskFilters = {
  search: '',
  status: '',
  priority: '',
  assigneeId: '',
  projectId: '',
  sort: 'dueDate',
  order: 'asc',
  page: 1,
}

function oneOf<T extends string>(value: string | null, allowed: readonly T[]): T | '' {
  return allowed.find((item) => item === value) ?? ''
}

/**
 * URL -> filters. The URL is user-editable, so every value is validated:
 * ?status=banana or ?page=-4 silently falls back to the default instead of breaking the page.
 */
export function parseFilters(params: URLSearchParams): TaskFilters {
  const sort = SORT_FIELDS.find((field) => field === params.get('sort')) ?? DEFAULT_FILTERS.sort
  const page = Number.parseInt(params.get('page') ?? '', 10)
  return {
    search: params.get('q')?.trim() ?? '',
    status: oneOf(params.get('status'), TASK_STATUSES),
    priority: oneOf(params.get('priority'), TASK_PRIORITIES),
    assigneeId: params.get('assignee') ?? '',
    projectId: params.get('project') ?? '',
    sort,
    order: params.get('order') === 'desc' ? 'desc' : params.get('order') === 'asc' ? 'asc' : defaultOrder(sort),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

/** Newest and priority read best high-to-low; the others low-to-high. */
export function defaultOrder(sort: SortField): SortOrder {
  return sort === 'newest' || sort === 'priority' ? 'desc' : 'asc'
}

/** filters -> URL. Only non-default values are written, so a clean page has a clean URL. */
export function toSearchParams(filters: TaskFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.search) params.set('q', filters.search)
  if (filters.status) params.set('status', filters.status)
  if (filters.priority) params.set('priority', filters.priority)
  if (filters.assigneeId) params.set('assignee', filters.assigneeId)
  if (filters.projectId) params.set('project', filters.projectId)
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set('sort', filters.sort)
  if (filters.order !== defaultOrder(filters.sort)) params.set('order', filters.order)
  if (filters.page > 1) params.set('page', String(filters.page))
  return params
}

export function hasActiveFilters(filters: TaskFilters): boolean {
  return Boolean(filters.search || filters.status || filters.priority || filters.assigneeId || filters.projectId)
}
