import { useConfirm } from '@/shared/components/confirm/confirm-context'
import type { Task } from '../types/task.types'
import { useDeleteTask } from './useTasks'

/** Confirm first, then delete. Resolves true only if the task was actually deleted. */
export function useDeleteTaskFlow() {
  const confirm = useConfirm()
  const { mutateAsync, isPending, error, reset } = useDeleteTask()

  async function requestDelete(task: Task): Promise<boolean> {
    reset()
    const confirmed = await confirm({
      title: `Delete "${task.title}"?`,
      message: 'This cannot be undone.',
      confirmLabel: 'Delete task',
    })
    if (!confirmed) return false
    try {
      await mutateAsync(task.id)
      return true
    } catch {
      return false
    }
  }

  return { requestDelete, isDeleting: isPending, deleteError: error }
}
