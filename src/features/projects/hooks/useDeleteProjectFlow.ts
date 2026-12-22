import { useConfirm } from '@/shared/components/confirm/confirm-context'
import { useDeleteProject } from './useProjects'
import type { Project } from '../types/project.types'

/**
 * Ask first, then delete. Shared by the project list and the details page so the wording,
 * the "N tasks will be deleted" warning and the error handling exist once.
 * Resolves true only when the project was actually deleted.
 */
export function useDeleteProjectFlow() {
  const confirm = useConfirm()
  const { mutateAsync, isPending, error, reset } = useDeleteProject()

  async function requestDelete(project: Project, taskCount: number): Promise<boolean> {
    reset()
    const taskWarning =
      taskCount > 0 ? ` Its ${taskCount} ${taskCount === 1 ? 'task' : 'tasks'} will be deleted too.` : ''
    const confirmed = await confirm({
      title: `Delete "${project.name}"?`,
      message: `This cannot be undone.${taskWarning}`,
      confirmLabel: 'Delete project',
    })
    if (!confirmed) return false
    try {
      await mutateAsync(project.id)
      return true
    } catch {
      return false // the error is exposed through `error` below
    }
  }

  return { requestDelete, isDeleting: isPending, deleteError: error }
}
