import type { Task } from '@/features/tasks/types/task.types'

export interface ProjectProgress {
  done: number
  total: number
  /** Whole number 0 to 100. A project with no tasks is 0%, never NaN. */
  percent: number
}

/** Pure function: easy to unit test (Day 9). */
export function getProgress(tasks: Pick<Task, 'status'>[]): ProjectProgress {
  const total = tasks.length
  const done = tasks.filter((task) => task.status === 'done').length
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}
