import { ErrorState } from '@/shared/components/common/ErrorState'
import { Modal } from '@/shared/components/ui/Modal'
import { useUsers } from '@/features/team/hooks/useUsers'
import { useCreateProject, useUpdateProject } from '../hooks/useProjects'
import type { ProjectFormValues } from '../schemas/project.schema'
import type { Project } from '../types/project.types'
import { ProjectForm } from './ProjectForm'

type ProjectFormDialogProps = {
  /** Pass a project to edit it; leave undefined to create a new one. */
  project?: Project
  onClose: () => void
}

function toInputDate(date: Date): string {
  const offsetMs = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 10)
}

function buildDefaults(project?: Project): ProjectFormValues {
  if (project) {
    const { name, description, status, startDate, deadline, memberIds } = project
    return { name, description, status, startDate, deadline, memberIds }
  }
  const today = new Date()
  const inThirtyDays = new Date(today.getTime() + 30 * 86_400_000)
  return {
    name: '',
    description: '',
    status: 'planned',
    startDate: toInputDate(today),
    deadline: toInputDate(inThirtyDays),
    memberIds: [],
  }
}

/** One dialog for both modes. Create vs edit is decided by whether `project` was passed. */
export function ProjectFormDialog({ project, onClose }: ProjectFormDialogProps) {
  const users = useUsers()
  const create = useCreateProject()
  const update = useUpdateProject(project?.id ?? '')
  const mutation = project ? update : create

  async function handleSubmit(values: ProjectFormValues) {
    try {
      await mutation.mutateAsync(values)
      onClose()
    } catch {
      // The error is shown through mutation.error; the dialog stays open so nothing typed is lost.
    }
  }

  return (
    <Modal title={project ? 'Edit project' : 'New project'} onClose={onClose}>
      {users.isPending && <p className="text-slate-600">Loading team members…</p>}
      {users.isError && <ErrorState message={users.error.message} onRetry={() => void users.refetch()} />}
      {users.data && (
        <ProjectForm
          defaultValues={buildDefaults(project)}
          members={users.data}
          submitLabel={project ? 'Save changes' : 'Create project'}
          serverError={mutation.error?.message}
          onSubmit={handleSubmit}
          onCancel={onClose}
        />
      )}
    </Modal>
  )
}
