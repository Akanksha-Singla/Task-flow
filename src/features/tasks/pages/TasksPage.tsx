import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Can } from '@/features/auth/components/Can'
import { useProjects } from '@/features/projects/hooks/useProjects'
import { useUsers } from '@/features/team/hooks/useUsers'
import { EmptyState } from '@/shared/components/common/EmptyState'
import { ErrorState } from '@/shared/components/common/ErrorState'
import { PageHeader } from '@/shared/components/common/PageHeader'
import { Skeleton } from '@/shared/components/common/Skeleton'
import { Button } from '@/shared/components/ui/Button'
import { Pagination } from '@/shared/components/ui/Pagination'
import { TaskFormDialog } from '../components/TaskFormDialog'
import { TaskTable } from '../components/TaskTable'
import { TaskToolbar } from '../components/TaskToolbar'
import { useDeleteTaskFlow } from '../hooks/useDeleteTaskFlow'
import { useTaskFilters } from '../hooks/useTaskFilters'
import { useTaskPage } from '../hooks/useTasks'
import type { Task } from '../types/task.types'
import { PAGE_SIZE, hasActiveFilters } from '../utils/taskFilters'

/** null = closed, 'create' = new task, Task = editing that task. */
type DialogState = null | 'create' | Task

/**
 * Day 5: search, filters, sorting and pagination. The filters live in the URL (useTaskFilters),
 * the server does the filtering (JSON Server query string), and TanStack Query caches each page.
 */
export function TasksPage() {
  const { filters, update, clear } = useTaskFilters()
  const tasks = useTaskPage(filters)
  const projects = useProjects()
  const users = useUsers()
  const { requestDelete, deleteError } = useDeleteTaskFlow()
  const [dialog, setDialog] = useState<DialogState>(null)

  const totalPages = Math.max(1, Math.ceil(tasks.total / PAGE_SIZE))

  // If the page no longer exists (deleted the last task on it, or a stale ?page=9 link), go to the last page.
  useEffect(() => {
    if (!tasks.isPending && !tasks.isPlaceholderData && filters.page > totalPages) {
      update({ page: totalPages })
    }
  }, [tasks.isPending, tasks.isPlaceholderData, filters.page, totalPages, update])

  const failed = tasks.isError || users.isError
  const loading = (tasks.isPending || users.isPending) && !failed
  const filtered = hasActiveFilters(filters)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tasks"
        description="Everything assigned across your projects"
        actions={
          <Can action="task:create">
            <Button onClick={() => setDialog('create')}>
              <Plus className="h-4 w-4" aria-hidden="true" /> New task
            </Button>
          </Can>
        }
      />

      {users.data && projects.data && (
        <TaskToolbar filters={filters} members={users.data} projects={projects.data} onChange={update} onClear={clear} />
      )}

      {deleteError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
          Could not delete the task: {deleteError.message}
        </p>
      )}

      {loading && <Skeleton className="h-64 w-full" />}

      {failed && (
        <ErrorState
          message={(tasks.error ?? users.error)?.message ?? 'Failed to load tasks'}
          onRetry={() => {
            void tasks.refetch()
            void users.refetch()
          }}
        />
      )}

      {!failed && !loading && users.data && tasks.items && (
        <>
          <p aria-live="polite" className="text-slate-600">
            {tasks.total} {tasks.total === 1 ? 'task' : 'tasks'}
            {filtered && ' match your filters'}
          </p>

          {tasks.items.length === 0 ? (
            filtered ? (
              <EmptyState
                title="No tasks match your filters"
                description="Try a different search or remove a filter."
                action={<Button variant="secondary" onClick={clear}>Clear filters</Button>}
              />
            ) : (
              <EmptyState
                title="No tasks yet"
                description="Tasks assigned in your projects will show up here."
                action={
                  <Can action="task:create">
                    <Button onClick={() => setDialog('create')}>Create the first task</Button>
                  </Can>
                }
              />
            )
          ) : (
            <>
              <div aria-busy={tasks.isPlaceholderData} className={tasks.isPlaceholderData ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
                <TaskTable
                  tasks={tasks.items}
                  members={users.data}
                  projects={projects.data}
                  onEdit={setDialog}
                  onDelete={(task) => void requestDelete(task)}
                />
              </div>
              <Pagination page={filters.page} pageSize={PAGE_SIZE} total={tasks.total} onPageChange={(page) => update({ page })} />
            </>
          )}
        </>
      )}

      {!failed && !loading && tasks.noProjects && (
        <EmptyState title="No tasks yet" description="You are not a member of any project yet." />
      )}

      {dialog !== null && <TaskFormDialog task={dialog === 'create' ? undefined : dialog} onClose={() => setDialog(null)} />}
    </div>
  )
}
