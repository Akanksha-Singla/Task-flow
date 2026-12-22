import { CalendarDays, Pencil, Trash2, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDate } from '@/shared/lib/date'
import { Can } from '@/features/auth/components/Can'
import type { ProjectProgress } from '../utils/progress'
import type { Project } from '../types/project.types'
import { ProgressBar } from './ProgressBar'
import { ProjectStatusBadge } from './ProjectStatusBadge'

type ProjectCardProps = {
  project: Project
  progress: ProjectProgress
  onEdit: (project: Project) => void
  onDelete: (project: Project) => void
}

/**
 * Presentation only: data comes in as props, user actions go out as callbacks.
 * The page decides what "edit" and "delete" actually do.
 */
export function ProjectCard({ project, progress, onEdit, onDelete }: ProjectCardProps) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-base font-semibold text-indigo-800">
          {project.name[0]}
        </span>
        <ProjectStatusBadge status={project.status} />
      </div>
      <div className="space-y-1.5">
        <h2 className="text-[15px] font-semibold">
          <Link to={`/projects/${project.id}`} className="hover:text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-brand-600">
            {project.name}
          </Link>
        </h2>
        <p className="leading-relaxed text-slate-600">{project.description}</p>
      </div>
      <ProgressBar {...progress} />
      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-slate-600">
        <span className="flex items-center gap-1.5">
          <Users className="h-4 w-4" aria-hidden="true" />
          {project.memberIds.length} members
        </span>
        <span className="flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          {formatDate(project.deadline)}
        </span>
      </div>
      <Can action="project:edit">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onEdit(project)}
            aria-label={`Edit ${project.name}`}
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 font-medium hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
          </button>
          <Can action="project:delete">
            <button
              type="button"
              onClick={() => onDelete(project)}
              aria-label={`Delete ${project.name}`}
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 font-medium text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
            </button>
          </Can>
        </div>
      </Can>
    </article>
  )
}
