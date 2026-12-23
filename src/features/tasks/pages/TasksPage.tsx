import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Can } from '@/features/auth/components/Can'
import { useProjects } from '@/features/projects/hooks/useProjects'
import { useUsers } from '@/features/team/hooks/useUsers'
import { EmptyState } from '@/shared/components/common/EmptyState'
import { ErrorState } from '@/shared/components/common/ErrorState'
import { PageHeader } from '@/shared/components/common/PageHeader'
import { Skeleton } from '@/shared/components/common/Skeleton'
import { Button } from '@/shared/components/ui/Button'
import { TaskFormDialog } from '../components/TaskFormDialog'
import { TaskTable } from '../components/TaskTable'
import { useDeleteTaskFlow } from '../hooks/useDeleteTaskFlow'
import { useVisibleTasks } from '../hooks/useTasks'
import type { Task } from '../types/task.types'

/** null = closed, 'create' = new task, Task = editing that task. */
type DialogState = null | 'create' | Task

/** Day 4: list + create/edit/delete. Day 5 adds search, filters, sorting and pagination on top of this. */
export function TasksPage() {
  const tasks = useVisibleTasks()
  const projects = useProjects()
  const users = useUsers()
  const { requestDelete, deleteError } = useDeleteTaskFlow()
  const [dialog, setDialog] = useState<DialogState>(null)

  const failed = tasks.isError || users.isError
  const loading = tasks.isPending || users.isPending

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tasks"
        description={tasks.data ? `${tasks.data.length} ${tasks.data.length === 1 ? 'task' : 'tasks'}` : 'Everything assigned across your projects'}
        actions={
          <Can action="task:create">
            <Button onClick={() => setDialog('create')}>
              <Plus className="h-4 w-4" aria-hidden="true" /> New task
            </Button>
          </Can>
        }
      />

      {deleteError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
          Could not delete the task: {deleteError.message}
        </p>
      )}

      {loading && !failed && <Skeleton className="h-64 w-full" />}

      {failed && (
        <ErrorState
          message={(tasks.error ?? users.error)?.message ?? 'Failed to load tasks'}
          onRetry={() => {
            void tasks.refetch()
            void users.refetch()
          }}
        />
      )}

      {tasks.data && users.data && tasks.data.length === 0 && (
        <EmptyState
          title="No tasks yet"
          description="Tasks assigned in your projects will show up here."
          action={
            <Can action="task:create">
              <Button onClick={() => setDialog('create')}>Create the first task</Button>
            </Can>
          }
        />
      )}

      {tasks.data && users.data && tasks.data.length > 0 && (
        <TaskTable
          tasks={tasks.data}
          members={users.data}
          projects={projects.data}
          onEdit={setDialog}
          onDelete={(task) => void requestDelete(task)}
        />
      )}

      {dialog !== null && <TaskFormDialog task={dialog === 'create' ? undefined : dialog} onClose={() => setDialog(null)} />}
    </div>
  )
}
