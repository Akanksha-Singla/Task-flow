import { cn } from '@/shared/lib/cn'
import { PROJECT_STATUS_LABEL, type ProjectStatus } from '../types/project.types'

const STATUS_STYLE: Record<ProjectStatus, string> = {
  planned: 'bg-slate-100 text-slate-700',
  active: 'bg-brand-50 text-indigo-800',
  on_hold: 'bg-amber-100 text-amber-900',
  completed: 'bg-green-100 text-green-800',
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', STATUS_STYLE[status])}>
      {PROJECT_STATUS_LABEL[status]}
    </span>
  )
}
