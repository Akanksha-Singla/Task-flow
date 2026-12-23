import { ArrowLeft, CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '@/config/api-client'
import { Can } from '@/features/auth/components/Can'
import { useCurrentUser } from '@/features/auth/hooks/useAuth'
import { useProjectTasks } from '@/features/tasks/hooks/useTasks'
import { TaskFormDialog } from '@/features/tasks/components/TaskFormDialog'
import { TaskTable } from '@/features/tasks/components/TaskTable'
import { useDeleteTaskFlow } from '@/features/tasks/hooks/useDeleteTaskFlow'
import type { Task } from '@/features/tasks/types/task.types'
import { useUsers } from '@/features/team/hooks/useUsers'
import { EmptyState } from '@/shared/components/common/EmptyState'
import { ErrorState } from '@/shared/components/common/ErrorState'
import { ForbiddenPage } from '@/shared/components/common/ForbiddenPage'
import { Skeleton } from '@/shared/components/common/Skeleton'
import { formatDate } from '@/shared/lib/date'
import { Button } from '@/shared/components/ui/Button'
import { ProgressBar } from '../components/ProgressBar'
import { ProjectFormDialog } from '../components/ProjectFormDialog'
import { ProjectStatusBadge } from '../components/ProjectStatusBadge'
import { useDeleteProjectFlow } from '../hooks/useDeleteProjectFlow'
import { canSeeProject, useProject } from '../hooks/useProjects'
import { getProgress } from '../utils/progress'

export function ProjectDetailsPage() {
  const { projectId = '' } = useParams()
  const navigate = useNavigate()
  const user = useCurrentUser()
  const project = useProject(projectId)
  const tasks = useProjectTasks(projectId)
  const users = useUsers()
  const { requestDelete, isDeleting, deleteError } = useDeleteProjectFlow()
  const [editing, setEditing] = useState(false)
  const { requestDelete: requestDeleteTask, deleteError: taskDeleteError } = useDeleteTaskFlow()
  /** null = closed, 'create' = new task in this project, Task = editing it. */
  const [taskDialog, setTaskDialog] = useState<null | 'create' | Task>(null)

  if (project.isPending) return <Skeleton className="h-64 w-full" />

  if (project.isError) {
    if (project.error instanceof ApiError && project.error.status === 404) {
      return (
        <EmptyState
          title="Project not found"
          description="It may have been deleted."
          action={<Link to="/projects" className="font-semibold text-brand-700 underline">Back to projects</Link>}
        />
      )
    }
    return <ErrorState message={project.error.message} onRetry={() => void project.refetch()} />
  }

  if (!canSeeProject(user, project.data)) return <ForbiddenPage />

  const data = project.data
  const projectTasks = tasks.data ?? []
  const nameOf = (id: string) => users.data?.find((member) => member.id === id)?.name ?? 'Unknown'

  async function handleDelete() {
    if (await requestDelete(data, projectTasks.length)) navigate('/projects', { replace: true })
  }

  return (
    <div className="space-y-6">
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Projects
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-[22px] font-semibold tracking-tight">{data.name}</h1>
            <ProjectStatusBadge status={data.status} />
          </div>
          <p className="max-w-2xl text-slate-600">{data.description}</p>
          <p className="flex items-center gap-1.5 text-slate-600">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            {formatDate(data.startDate)} → {formatDate(data.deadline)}
          </p>
        </div>
        <div className="flex gap-2">
          <Can action="project:edit">
            <Button variant="secondary" onClick={() => setEditing(true)}>
              <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
            </Button>
          </Can>
          <Can action="project:delete">
            <Button variant="danger" disabled={isDeleting} onClick={() => void handleDelete()}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
            </Button>
          </Can>
        </div>
      </header>

      {deleteError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
          Could not delete the project: {deleteError.message}
        </p>
      )}

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <ProgressBar {...getProgress(projectTasks)} />
        <div>
          <h2 className="mb-2 text-sm font-medium">Members</h2>
          <ul className="flex flex-wrap gap-2">
            {data.memberIds.map((id) => (
              <li key={id} className="rounded-full bg-slate-100 px-3 py-1 text-sm">
                {nameOf(id)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">Tasks</h2>
          <Can action="task:create">
            <Button variant="secondary" onClick={() => setTaskDialog('create')}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add task
            </Button>
          </Can>
        </div>
        {taskDeleteError && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
            Could not delete the task: {taskDeleteError.message}
          </p>
        )}
        {tasks.isPending && <Skeleton className="h-32 w-full" />}
        {tasks.isError && <ErrorState message={tasks.error.message} onRetry={() => void tasks.refetch()} />}
        {tasks.data && tasks.data.length === 0 && (
          <EmptyState title="No tasks yet" description="Add the first task to get this project moving." />
        )}
        {tasks.data && tasks.data.length > 0 && users.data && (
          <TaskTable
            tasks={tasks.data}
            members={users.data}
            onEdit={setTaskDialog}
            onDelete={(task) => void requestDeleteTask(task)}
          />
        )}
      </section>

      {taskDialog !== null && (
        <TaskFormDialog
          task={taskDialog === 'create' ? undefined : taskDialog}
          defaultProjectId={data.id}
          onClose={() => setTaskDialog(null)}
        />
      )}

      {editing && <ProjectFormDialog project={data} onClose={() => setEditing(false)} />}
    </div>
  )
}
