import { Pencil, Trash2 } from 'lucide-react'
import { useCurrentUser } from '@/features/auth/hooks/useAuth'
import { usePermission } from '@/features/auth/hooks/usePermission'
import type { Project } from '@/features/projects/types/project.types'
import type { TeamMember } from '@/features/team/types/user.types'
import { formatDate } from '@/shared/lib/date'
import type { Task } from '../types/task.types'
import { TaskPriorityBadge, TaskStatusBadge } from './TaskBadges'

type TaskTableProps = {
  tasks: Task[]
  members: TeamMember[]
  /** Pass projects to show a Project column (Tasks page). Omit it inside a project page. */
  projects?: Project[]
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

/** Presentation: data in as props, actions out as callbacks. Row buttons obey the permission rules. */
export function TaskTable({ tasks, members, projects, onEdit, onDelete }: TaskTableProps) {
  const allowed = usePermission()
  const user = useCurrentUser()
  const nameOf = (id: string) => members.find((member) => member.id === id)?.name ?? 'Unknown'
  const projectName = (id: string) => projects?.find((project) => project.id === id)?.name ?? 'Unknown'

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[720px] text-left">
        <thead className="border-b border-line text-sm text-slate-600">
          <tr>
            <th className="px-4 py-3 font-medium">Task</th>
            {projects && <th className="px-4 py-3 font-medium">Project</th>}
            <th className="px-4 py-3 font-medium">Assignee</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Priority</th>
            <th className="px-4 py-3 font-medium">Due</th>
            <th className="px-4 py-3 font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="border-b border-slate-100 last:border-0">
              <td className="px-4 py-3 font-medium">
                {task.title}
                {task.assigneeId === user?.id && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-normal text-slate-600">You</span>}
              </td>
              {projects && <td className="px-4 py-3">{projectName(task.projectId)}</td>}
              <td className="px-4 py-3">{nameOf(task.assigneeId)}</td>
              <td className="px-4 py-3">
                <TaskStatusBadge status={task.status} />
              </td>
              <td className="px-4 py-3">
                <TaskPriorityBadge priority={task.priority} />
              </td>
              <td className="px-4 py-3">{formatDate(task.dueDate)}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  {allowed('task:edit', { task }) && (
                    <button
                      type="button"
                      onClick={() => onEdit(task)}
                      aria-label={`Edit ${task.title}`}
                      className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-600"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  {allowed('task:delete') && (
                    <button
                      type="button"
                      onClick={() => onDelete(task)}
                      aria-label={`Delete ${task.title}`}
                      className="flex h-11 w-11 items-center justify-center rounded-lg text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
