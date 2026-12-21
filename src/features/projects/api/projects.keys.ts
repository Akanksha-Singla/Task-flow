/**
 * Query keys live in one place so queries and invalidations always agree.
 * Later: after creating a project we call invalidateQueries({ queryKey: projectKeys.all }).
 */
export const projectKeys = {
  all: ['projects'] as const,
  list: () => [...projectKeys.all, 'list'] as const,
}
