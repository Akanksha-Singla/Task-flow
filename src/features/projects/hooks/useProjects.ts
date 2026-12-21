import { useQuery } from '@tanstack/react-query'
import { projectsApi } from '../api/projects.api'
import { projectKeys } from '../api/projects.keys'

/** Components call this hook. They never call fetch or know the endpoint. */
export function useProjects() {
  return useQuery({
    queryKey: projectKeys.list(),
    queryFn: projectsApi.getAll,
  })
}
