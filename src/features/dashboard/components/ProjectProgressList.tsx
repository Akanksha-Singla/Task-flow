import { Link } from 'react-router-dom'
import { ProgressBar } from '@/features/projects/components/ProgressBar'
import { ProjectStatusBadge } from '@/features/projects/components/ProjectStatusBadge'
import type { ProjectWithProgress } from '../utils/stats'

export function ProjectProgressList({ items }: { items: ProjectWithProgress[] }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm" aria-label="Project progress">
      <h2 className="mb-3 text-base font-semibold">Project progress</h2>
      {items.length === 0 ? (
        <p className="py-6 text-center text-slate-500">No projects yet.</p>
      ) : (
        <ul className="space-y-5">
          {items.map(({ project, progress }) => (
            <li key={project.id} className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Link to={`/projects/${project.id}`} className="font-medium hover:text-brand-700 hover:underline">
                  {project.name}
                </Link>
                <ProjectStatusBadge status={project.status} />
              </div>
              <ProgressBar {...progress} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
