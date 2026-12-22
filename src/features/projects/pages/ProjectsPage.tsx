import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Can } from '@/features/auth/components/Can'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { CardGridSkeleton } from '@/shared/components/common/Skeleton'
import { EmptyState } from '@/shared/components/common/EmptyState'
import { ErrorState } from '@/shared/components/common/ErrorState'
import { PageHeader } from '@/shared/components/common/PageHeader'
import { Button } from '@/shared/components/ui/Button'
import { ProjectCard } from '../components/ProjectCard'
import { ProjectFormDialog } from '../components/ProjectFormDialog'
import { useDeleteProjectFlow } from '../hooks/useDeleteProjectFlow'
import { useProjects } from '../hooks/useProjects'
import { getProgress } from '../utils/progress'
import type { Project } from '../types/project.types'

/** null = dialog closed, 'create' = new project, Project = editing that project. */
type DialogState = null | 'create' | Project

export function ProjectsPage() {
  const { data: projects, isPending, isError, error, refetch } = useProjects()
  const { data: tasks = [] } = useTasks() // progress bars degrade to 0% if tasks fail to load
  const { requestDelete, deleteError } = useDeleteProjectFlow()
  const [dialog, setDialog] = useState<DialogState>(null)

  const newProjectButton = (
    <Can action="project:create">
      <Button onClick={() => setDialog('create')}>
        <Plus className="h-4 w-4" aria-hidden="true" /> New project
      </Button>
    </Can>
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title="Projects"
        description={projects ? `${projects.length} ${projects.length === 1 ? 'project' : 'projects'}` : 'Everything your team is working on'}
        actions={newProjectButton}
      />

      {deleteError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
          Could not delete the project: {deleteError.message}
        </p>
      )}

      {isPending && <CardGridSkeleton />}

      {isError && <ErrorState message={error.message} onRetry={() => void refetch()} />}

      {projects && projects.length === 0 && (
        <EmptyState
          title="No projects yet"
          description="Projects you are a member of will show up here."
          action={<Can action="project:create"><Button onClick={() => setDialog('create')}>Create your first project</Button></Can>}
        />
      )}

      {projects && projects.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              progress={getProgress(tasks.filter((task) => task.projectId === project.id))}
              onEdit={setDialog}
              onDelete={(target) => void requestDelete(target, tasks.filter((task) => task.projectId === target.id).length)}
            />
          ))}
        </div>
      )}

      {dialog !== null && (
        <ProjectFormDialog project={dialog === 'create' ? undefined : dialog} onClose={() => setDialog(null)} />
      )}
    </div>
  )
}
