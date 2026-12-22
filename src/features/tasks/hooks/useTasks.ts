import { useQuery } from '@tanstack/react-query'
import { tasksApi } from '../api/tasks.api'

export const taskKeys = {
  all: ['tasks'] as const,
  list: () => [...taskKeys.all, 'list'] as const,
  byProject: (projectId: string) => [...taskKeys.all, 'project', projectId] as const,
}

/** All tasks. Day 3 uses it for project progress; Day 4 builds the Tasks page on it. */
export function useTasks() {
  return useQuery({ queryKey: taskKeys.list(), queryFn: tasksApi.getAll })
}

export function useProjectTasks(projectId: string) {
  return useQuery({ queryKey: taskKeys.byProject(projectId), queryFn: () => tasksApi.getByProject(projectId) })
}
