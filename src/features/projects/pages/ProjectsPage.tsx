import { CardGridSkeleton } from '@/shared/components/common/Skeleton'
import { EmptyState } from '@/shared/components/common/EmptyState'
import { ErrorState } from '@/shared/components/common/ErrorState'
import { PageHeader } from '@/shared/components/common/PageHeader'
import { ProjectCard } from '../components/ProjectCard'
import { useProjects } from '../hooks/useProjects'

/**
 * The page only decides WHICH state to show: loading, error, empty or data.
 * Fetching lives in the hook, rendering of one item lives in ProjectCard.
 */
export function ProjectsPage() {
  const { data: projects, isPending, isError, error, refetch } = useProjects()

  return (
    <div className="space-y-5">
      <PageHeader
        title="Projects"
        description={projects ? `${projects.length} projects in this workspace` : 'Everything your team is working on'}
      />

      {isPending && <CardGridSkeleton />}

      {isError && <ErrorState message={error.message} onRetry={() => void refetch()} />}

      {projects && projects.length === 0 && (
        <EmptyState title="No projects yet" description="Projects you create will show up here." />
      )}

      {projects && projects.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  )
}
