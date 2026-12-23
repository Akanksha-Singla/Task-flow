import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/hooks/useAuth'
import { taskKeys } from '@/features/tasks/api/tasks.keys'
import { projectsApi } from '../api/projects.api'
import { projectKeys } from '../api/projects.keys'
import type { ProjectFormValues } from '../schemas/project.schema'
import type { Project } from '../types/project.types'

/** Admins see every project; a User sees only projects they are a member of. */
export function canSeeProject(user: { id: string; role: string } | null, project: Project): boolean {
  return user?.role === 'admin' || (user !== null && project.memberIds.includes(user.id))
}

/** Components call these hooks. They never call fetch or know the endpoint. */
export function useProjects() {
  const user = useCurrentUser()
  return useQuery({
    queryKey: projectKeys.list(),
    queryFn: projectsApi.getAll,
    // select reshapes the cached data per component without a second request.
    select: (projects) => projects.filter((project) => canSeeProject(user, project)),
  })
}

export function useProject(id: string) {
  return useQuery({ queryKey: projectKeys.detail(id), queryFn: () => projectsApi.getById(id) })
}

/**
 * Mutations change data on the server. When they succeed we mark the cached projects stale,
 * TanStack Query refetches, and every screen showing projects updates without a page reload.
 */
export function useCreateProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: projectsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectKeys.all }),
  })
}

export function useUpdateProject(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: ProjectFormValues) => projectsApi.update(id, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectKeys.all }),
  })
}

export function useDeleteProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: projectsApi.remove,
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: projectKeys.detail(id) })
      // Drop it from the cached list right away, so the list page never flashes the deleted project
      // while the background refetch below is still running.
      queryClient.setQueryData<Project[]>(projectKeys.list(), (old) => old?.filter((project) => project.id !== id))
      void queryClient.invalidateQueries({ queryKey: projectKeys.all })
      // Its tasks were deleted too, so task caches are stale as well.
      void queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
  })
}
