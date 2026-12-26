import type { Project } from '@/features/projects/types/project.types'
import { getProgress, type ProjectProgress } from '@/features/projects/utils/progress'
import type { Task, TaskPriority, TaskStatus } from '@/features/tasks/types/task.types'
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_LABEL,
  TASK_STATUSES,
  TASK_STATUS_LABEL,
} from '@/features/tasks/types/task.types'
import type { TeamMember } from '@/features/team/types/user.types'
import { toInputDate } from '@/shared/lib/date'

/**
 * Every number on the dashboards comes from these pure functions (no React, no fetching), so they are easy to
 * unit test on Day 9. Dates are ISO strings like "2026-12-26"; the same format compares correctly as text.
 */

export const DUE_SOON_DAYS = 7

const DAY_MS = 86_400_000
const toTime = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

export function getToday(): string {
  return toInputDate(new Date())
}

export function addDays(iso: string, days: number): string {
  return new Date(toTime(iso) + days * DAY_MS).toISOString().slice(0, 10)
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((toTime(toIso) - toTime(fromIso)) / DAY_MS)
}

/** Overdue = not done and due before today. A task due today is not overdue yet. */
export function isOverdue(task: Pick<Task, 'status' | 'dueDate'>, today: string): boolean {
  return task.status !== 'done' && task.dueDate < today
}

/** Due soon = not done and due from today up to `days` days ahead. */
export function isDueSoon(task: Pick<Task, 'status' | 'dueDate'>, today: string, days = DUE_SOON_DAYS): boolean {
  return task.status !== 'done' && task.dueDate >= today && task.dueDate <= addDays(today, days)
}

export interface TaskStats {
  total: number
  done: number
  open: number
  overdue: number
  dueSoon: number
  /** Whole number 0 to 100. No tasks means 0, never NaN. */
  completionRate: number
}

export function getTaskStats(tasks: Task[], today: string): TaskStats {
  const done = tasks.filter((task) => task.status === 'done').length
  return {
    total: tasks.length,
    done,
    open: tasks.length - done,
    overdue: tasks.filter((task) => isOverdue(task, today)).length,
    dueSoon: tasks.filter((task) => isDueSoon(task, today)).length,
    completionRate: tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100),
  }
}

export interface Count<K extends string> {
  key: K
  label: string
  value: number
}

/** One entry per status in workflow order, including zeros, so the chart always shows all five columns. */
export function countByStatus(tasks: Task[]): Count<TaskStatus>[] {
  return TASK_STATUSES.map((key) => ({
    key,
    label: TASK_STATUS_LABEL[key],
    value: tasks.filter((task) => task.status === key).length,
  }))
}

export function countByPriority(tasks: Task[]): Count<TaskPriority>[] {
  return TASK_PRIORITIES.map((key) => ({
    key,
    label: TASK_PRIORITY_LABEL[key],
    value: tasks.filter((task) => task.priority === key).length,
  }))
}

export interface Workload {
  key: string
  label: string
  value: number
}

/** Open (not done) tasks per person, busiest first. People with nothing open are kept so the team is complete. */
export function workloadByMember(tasks: Task[], members: TeamMember[]): Workload[] {
  return members
    .map((member) => ({
      key: member.id,
      label: member.name,
      value: tasks.filter((task) => task.assigneeId === member.id && task.status !== 'done').length,
    }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
}

export function upcomingTasks(tasks: Task[], today: string, limit = 5): Task[] {
  return tasks
    .filter((task) => isDueSoon(task, today))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || b.priorityRank - a.priorityRank)
    .slice(0, limit)
}

export function overdueTasks(tasks: Task[], today: string, limit = 5): Task[] {
  return tasks
    .filter((task) => isOverdue(task, today))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || b.priorityRank - a.priorityRank)
    .slice(0, limit)
}

export interface ProjectWithProgress {
  project: Project
  progress: ProjectProgress
}

export function projectsWithProgress(projects: Project[], tasks: Task[]): ProjectWithProgress[] {
  return projects.map((project) => ({
    project,
    progress: getProgress(tasks.filter((task) => task.projectId === project.id)),
  }))
}

export interface DashboardModel {
  role: 'admin' | 'user'
  stats: TaskStats
  activeProjects: number
  byStatus: Count<TaskStatus>[]
  byPriority: Count<TaskPriority>[]
  /** Admin only. */
  workload: Workload[]
  upcoming: Task[]
  overdue: Task[]
  projectProgress: ProjectWithProgress[]
}

/**
 * Builds everything a dashboard shows. An Admin's numbers cover every visible task; a User's cover only the tasks
 * assigned to them, while project progress still counts ALL tasks of their projects (it is a team number).
 */
export function buildDashboard(input: {
  role: 'admin' | 'user'
  userId: string
  tasks: Task[]
  projects: Project[]
  members: TeamMember[]
  today: string
}): DashboardModel {
  const { role, userId, tasks, projects, members, today } = input
  const scope = role === 'admin' ? tasks : tasks.filter((task) => task.assigneeId === userId)
  return {
    role,
    stats: getTaskStats(scope, today),
    activeProjects: projects.filter((project) => project.status === 'active').length,
    byStatus: countByStatus(scope),
    byPriority: countByPriority(scope),
    workload: role === 'admin' ? workloadByMember(tasks, members) : [],
    upcoming: upcomingTasks(scope, today),
    overdue: overdueTasks(scope, today),
    projectProgress: projectsWithProgress(projects, tasks),
  }
}
