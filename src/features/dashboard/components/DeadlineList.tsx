import { Link } from 'react-router-dom'
import { TaskPriorityBadge } from '@/features/tasks/components/TaskBadges'
import type { Task } from '@/features/tasks/types/task.types'
import { formatDate } from '@/shared/lib/date'
import { daysBetween } from '../utils/stats'

type DeadlineListProps = {
  title: string
  tasks: Task[]
  today: string
  emptyText: string
  projectName: (projectId: string) => string
  /** Overdue lists show "3 days overdue"; upcoming lists show "in 2 days". */
  kind: 'upcoming' | 'overdue'
}

function relativeLabel(task: Task, today: string, kind: 'upcoming' | 'overdue'): string {
  const days = daysBetween(task.dueDate, today)
  if (kind === 'overdue') return `${days} ${days === 1 ? 'day' : 'days'} overdue`
  const ahead = -days
  if (ahead === 0) return 'Due today'
  return `Due in ${ahead} ${ahead === 1 ? 'day' : 'days'}`
}

export function DeadlineList({ title, tasks, today, emptyText, projectName, kind }: DeadlineListProps) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm" aria-label={title}>
      <h2 className="mb-3 text-base font-semibold">{title}</h2>
      {tasks.length === 0 ? (
        <p className="py-6 text-center text-slate-500">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{task.title}</p>
                <p className="truncate text-sm text-slate-500">
                  {projectName(task.projectId)} · {formatDate(task.dueDate)}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <TaskPriorityBadge priority={task.priority} />
                <span className={kind === 'overdue' ? 'text-sm font-medium text-red-700' : 'text-sm text-slate-600'}>
                  {relativeLabel(task, today, kind)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link to="/tasks" className="mt-3 inline-block font-medium text-brand-700 hover:underline">
        View all tasks
      </Link>
    </section>
  )
}
