import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useProjects } from '@/features/projects/hooks/useProjects'
import { tasksApi } from '../api/tasks.api'
import { taskKeys } from '../api/tasks.keys'
import type { TaskFormValues } from '../schemas/task.schema'
import type { TaskFilters } from '../utils/taskFilters'

/** All tasks. */
export function useTasks() {
  return useQuery({ queryKey: taskKeys.list(), queryFn: tasksApi.getAll })
}

export function useProjectTasks(projectId: string) {
  return useQuery({ queryKey: taskKeys.byProject(projectId), queryFn: () => tasksApi.getByProject(projectId) })
}

/**
 * One page of tasks for the Tasks screen. Admins see every project's tasks; a User only sees tasks of projects
 * they belong to. useProjects already applies that membership rule, so we reuse its project ids.
 */
export function useTaskPage(filters: TaskFilters) {
  const projects = useProjects()
  const allowedIds = projects.data?.map((project) => project.id) ?? []
  // A project filter can only narrow the list, never reach outside the allowed projects.
  const projectIds = filters.projectId && allowedIds.includes(filters.projectId) ? [filters.projectId] : allowedIds

  const page = useQuery({
    queryKey: taskKeys.page(filters, projectIds),
    queryFn: () => tasksApi.getPage(filters, projectIds),
    enabled: projects.isSuccess && projectIds.length > 0,
    // While the next page loads, keep showing the previous one instead of flashing a skeleton.
    placeholderData: keepPreviousData,
  })

  return {
    items: page.data?.items,
    total: page.data?.total ?? 0,
    // With no allowed projects the query is disabled: that is an empty result, not a loading state.
    isPending: projects.isPending || (projectIds.length > 0 && page.isPending),
    isFetching: page.isFetching,
    isPlaceholderData: page.isPlaceholderData,
    isError: projects.isError || page.isError,
    error: projects.error ?? page.error,
    noProjects: projects.isSuccess && projectIds.length === 0,
    refetch: () => Promise.all([projects.refetch(), page.refetch()]),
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
