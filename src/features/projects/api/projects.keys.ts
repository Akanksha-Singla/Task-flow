/**
 * Query keys live in one place so queries and invalidations always agree.
 * Invalidating projectKeys.all refreshes the list AND every detail query (they share the prefix).
 */
export const projectKeys = {
  all: ['projects'] as const,
  list: () => [...projectKeys.all, 'list'] as const,
  detail: (id: string) => [...projectKeys.all, 'detail', id] as const,
}
