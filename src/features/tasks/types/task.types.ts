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
