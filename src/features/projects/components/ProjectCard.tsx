import { CalendarDays, Users } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { PROJECT_STATUS_LABEL, type Project, type ProjectStatus } from '../types/project.types'

const STATUS_STYLE: Record<ProjectStatus, string> = {
  planned: 'bg-slate-100 text-slate-700',
  active: 'bg-brand-50 text-indigo-800',
  on_hold: 'bg-amber-100 text-amber-900',
  completed: 'bg-green-100 text-green-800',
}

type ProjectCardProps = { project: Project }

/** Pure presentation: receives a project, renders it, fetches nothing. */
export function ProjectCard({ project }: ProjectCardProps) {
  const deadline = new Date(`${project.deadline}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <article className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-base font-semibold text-indigo-800">
          {project.name[0]}
        </span>
        <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', STATUS_STYLE[project.status])}>
          {PROJECT_STATUS_LABEL[project.status]}
        </span>
      </div>
      <div className="space-y-1.5">
        <h2 className="text-[15px] font-semibold">{project.name}</h2>
        <p className="leading-relaxed text-slate-600">{project.description}</p>
      </div>
      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-slate-600">
        <span className="flex items-center gap-1.5">
          <Users className="h-4 w-4" aria-hidden="true" />
          {project.memberIds.length} members
        </span>
        <span className="flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          {deadline}
        </span>
      </div>
    </article>
  )
}
