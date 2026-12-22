export type ProjectStatus = 'planned' | 'active' | 'on_hold' | 'completed'

/** Mirrors one record of the `projects` collection in mock/db.seed.json. */
export interface Project {
  id: string
  name: string
  description: string
  status: ProjectStatus
  /** ISO date without time, for example "2026-11-01". */
  startDate: string
  deadline: string
  memberIds: string[]
  createdAt: string
}

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  planned: 'Planned',
  active: 'Active',
  on_hold: 'On hold',
  completed: 'Completed',
}

export const PROJECT_STATUSES = ['planned', 'active', 'on_hold', 'completed'] as const satisfies readonly ProjectStatus[]
