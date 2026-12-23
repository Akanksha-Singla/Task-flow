import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useProjects } from '@/features/projects/hooks/useProjects'
import { tasksApi } from '../api/tasks.api'
import { taskKeys } from '../api/tasks.keys'
import type { TaskFormValues } from '../schemas/task.schema'

/** All tasks. */
export function useTasks() {
  return useQuery({ queryKey: taskKeys.list(), queryFn: tasksApi.getAll })
}

export function useProjectTasks(projectId: string) {
  return useQuery({ queryKey: taskKeys.byProject(projectId), queryFn: () => tasksApi.getByProject(projectId) })
}

/**
 * Tasks the current user is allowed to see: every task for an Admin, tasks of their own projects for a User.
 * useProjects already filters projects by membership, so tasks reuse that rule instead of repeating it.
 */
export function useVisibleTasks() {
  const tasks = useTasks()
  const projects = useProjects()
  const visibleProjectIds = new Set(projects.data?.map((project) => project.id))
  return {
    data: tasks.data && projects.data ? tasks.data.filter((task) => visibleProjectIds.has(task.projectId)) : undefined,
    isPending: tasks.isPending || projects.isPending,
    isError: tasks.isError || projects.isError,
    error: tasks.error ?? projects.error,
    refetch: () => Promise.all([tasks.refetch(), projects.refetch()]),
  }
}

/** Any task change can affect the global list, a project's list and project progress, so refresh all of them. */
function useRefreshTasks() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: taskKeys.all })
}

export function useCreateTask() {
  const refresh = useRefreshTasks()
  return useMutation({ mutationFn: tasksApi.create, onSuccess: refresh })
}

export function useUpdateTask(id: string) {
  const refresh = useRefreshTasks()
  return useMutation({ mutationFn: (values: TaskFormValues) => tasksApi.update(id, values), onSuccess: refresh })
}

export function useDeleteTask() {
  const refresh = useRefreshTasks()
  return useMutation({ mutationFn: tasksApi.remove, onSuccess: refresh })
}
