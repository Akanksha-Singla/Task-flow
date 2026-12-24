/** Same pattern as projectKeys: one place for query keys, so queries and invalidations agree. */
import type { TaskFilters } from '../utils/taskFilters'

export const taskKeys = {
  all: ['tasks'] as const,
  list: () => [...taskKeys.all, 'list'] as const,
  /** Filters are part of the key: every different filter combination is cached on its own. */
  page: (filters: TaskFilters, projectIds: string[]) => [...taskKeys.all, 'page', filters, projectIds] as const,
  byProject: (projectId: string) => [...taskKeys.all, 'project', projectId] as const,
}
