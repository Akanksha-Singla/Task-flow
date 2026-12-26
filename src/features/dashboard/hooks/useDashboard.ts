import { useMemo } from 'react'
import { useCurrentUser } from '@/features/auth/hooks/useAuth'
import { useProjects } from '@/features/projects/hooks/useProjects'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { useUsers } from '@/features/team/hooks/useUsers'
import { buildDashboard, getToday } from '../utils/stats'

/**
 * Joins three server-state queries (projects, tasks, team) and derives the dashboard from them.
 * Nothing is stored in state: the numbers are DERIVED from query data, so they can never go stale or disagree.
 */
export function useDashboard() {
  const user = useCurrentUser()
  const projects = useProjects() // already limited to the projects this user may see
  const tasks = useTasks()
  const users = useUsers()
  const today = getToday()

  const model = useMemo(() => {
    if (!user || !projects.data || !tasks.data || !users.data) return undefined
    const visibleProjectIds = new Set(projects.data.map((project) => project.id))
    return buildDashboard({
      role: user.role,
      userId: user.id,
      tasks: tasks.data.filter((task) => visibleProjectIds.has(task.projectId)),
      projects: projects.data,
      members: users.data,
      today,
    })
    // Recomputed only when the data (or the day) changes, not on every render.
  }, [user, projects.data, tasks.data, users.data, today])

  const failed = projects.error ?? tasks.error ?? users.error
  return {
    model,
    members: users.data,
    isPending: !failed && !model,
    error: failed,
    refetch: () => Promise.all([projects.refetch(), tasks.refetch(), users.refetch()]),
  }
}
