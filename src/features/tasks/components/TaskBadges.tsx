import { cn } from '@/shared/lib/cn'
import {
  TASK_PRIORITY_LABEL,
  TASK_STATUS_LABEL,
  type TaskPriority,
  type TaskStatus,
} from '../types/task.types'

const STATUS_STYLE: Record<TaskStatus, string> = {
  assigned: 'bg-slate-100 text-slate-700',
  planning: 'bg-violet-100 text-violet-800',
  in_progress: 'bg-brand-50 text-indigo-800',
  review: 'bg-amber-100 text-amber-900',
  done: 'bg-green-100 text-green-800',
}

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-sky-100 text-sky-800',
  high: 'bg-orange-100 text-orange-900',
  critical: 'bg-red-100 text-red-800',
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', STATUS_STYLE[status])}>{TASK_STATUS_LABEL[status]}</span>
}

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  return <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', PRIORITY_STYLE[priority])}>{TASK_PRIORITY_LABEL[priority]}</span>
}
