import { usePermission } from '@/features/auth/hooks/usePermission'
import { useProjects } from '@/features/projects/hooks/useProjects'
import { useUsers } from '@/features/team/hooks/useUsers'
import { ErrorState } from '@/shared/components/common/ErrorState'
import { Modal } from '@/shared/components/ui/Modal'
import { toInputDate } from '@/shared/lib/date'
import { useCreateTask, useUpdateTask } from '../hooks/useTasks'
import type { TaskFormValues } from '../schemas/task.schema'
import type { Task } from '../types/task.types'
import { TaskForm } from './TaskForm'

type TaskFormDialogProps = {
  /** Pass a task to edit it; leave undefined to create one. */
  task?: Task
  /** Preselect a project when creating from a project page. */
  defaultProjectId?: string
  onClose: () => void
}

function buildDefaults(task?: Task, defaultProjectId = ''): TaskFormValues {
  if (task) {
    const { title, description, projectId, assigneeId, status, priority, dueDate } = task
    return { title, description, projectId, assigneeId, status, priority, dueDate }
  }
  const inAWeek = new Date(Date.now() + 7 * 86_400_000)
  return {
    title: '',
    description: '',
    projectId: defaultProjectId,
    assigneeId: '',
    status: 'assigned',
    priority: 'medium',
    dueDate: toInputDate(inAWeek),
  }
}

export function TaskFormDialog({ task, defaultProjectId, onClose }: TaskFormDialogProps) {
  const allowed = usePermission()
  const projects = useProjects()
  const users = useUsers()
  const create = useCreateTask()
  const update = useUpdateTask(task?.id ?? '')
  const mutation = task ? update : create
  const lockAssignment = !allowed('task:assign')

  async function handleSubmit(values: TaskFormValues) {
    // The form never lets a User change these, but the rule is enforced here too, not only in the UI.
    const safe = task && lockAssignment ? { ...values, projectId: task.projectId, assigneeId: task.assigneeId } : values
    try {
      await mutation.mutateAsync(safe)
      onClose()
    } catch {
      // Shown through mutation.error; the dialog stays open so nothing typed is lost.
    }
  }

  const loading = projects.isPending || users.isPending
  const failed = projects.error ?? users.error

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      {loading && !failed && <p className="text-slate-600">Loading…</p>}
      {failed && (
        <ErrorState
          message={failed.message}
          onRetry={() => {
            void projects.refetch()
            void users.refetch()
          }}
        />
      )}
      {projects.data && users.data && (
        <TaskForm
          defaultValues={buildDefaults(task, defaultProjectId)}
          projects={projects.data}
          members={users.data}
          lockAssignment={lockAssignment}
          submitLabel={task ? 'Save changes' : 'Create task'}
          serverError={mutation.error?.message}
          onSubmit={handleSubmit}
          onCancel={onClose}
        />
      )}
    </Modal>
  )
}
