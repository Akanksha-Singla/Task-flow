export type TaskStatus = 'assigned' | 'planning' | 'in_progress' | 'review' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'

/** Mirrors one record of the `tasks` collection. */
export interface Task {
  id: string
  projectId: string
  assigneeId: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  /** 1 (low) to 4 (critical). Stored so JSON Server can sort by priority. */
  priorityRank: number
  dueDate: string
  createdAt: string
  updatedAt: string
}

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  assigned: 'Assigned',
  planning: 'Planning',
  in_progress: 'In progress',
  review: 'Review',
  done: 'Done',
}

export const TASK_PRIORITY_LABEL: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
}

export const TASK_STATUSES = ['assigned', 'planning', 'in_progress', 'review', 'done'] as const satisfies readonly TaskStatus[]
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'critical'] as const satisfies readonly TaskPriority[]

/** Stored on every task so JSON Server can sort by priority (it cannot sort "low < critical" by text). */
export const PRIORITY_RANK: Record<TaskPriority, number> = { low: 1, medium: 2, high: 3, critical: 4 }
