/** Same pattern as projectKeys: one place for query keys, so queries and invalidations agree. */
export const taskKeys = {
  all: ['tasks'] as const,
  list: () => [...taskKeys.all, 'list'] as const,
  byProject: (projectId: string) => [...taskKeys.all, 'project', projectId] as const,
}
