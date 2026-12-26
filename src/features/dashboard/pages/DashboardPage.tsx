import { AlertTriangle, CalendarClock, CheckCircle2, FolderKanban, ListChecks, Percent } from 'lucide-react'
import { useCurrentUser } from '@/features/auth/hooks/useAuth'
import { TASK_PRIORITIES } from '@/features/tasks/types/task.types'
import { ErrorState } from '@/shared/components/common/ErrorState'
import { PageHeader } from '@/shared/components/common/PageHeader'
import { PageSkeleton } from '@/shared/components/common/Skeleton'
import BarChartCard from '../components/BarChartCard'
import { DeadlineList } from '../components/DeadlineList'
import { ProjectProgressList } from '../components/ProjectProgressList'
import { StatCard } from '../components/StatCard'
import { useDashboard } from '../hooks/useDashboard'
import { DUE_SOON_DAYS, getToday } from '../utils/stats'

/** Low to critical: one hue getting darker, because priority is an ordered scale, not four unrelated categories. */
const PRIORITY_COLORS: Record<(typeof TASK_PRIORITIES)[number], string> = {
  low: '#a5b4fc',
  medium: '#818cf8',
  high: '#6366f1',
  critical: '#4338ca',
}

/** One page, two views: the data and components are shared, the role decides which numbers and charts show. */
export function DashboardPage() {
  const user = useCurrentUser()
  const { model, isPending, error, refetch } = useDashboard()
  const today = getToday()

  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />
  if (isPending || !model || !user) return <PageSkeleton />

  const isAdmin = model.role === 'admin'
  const { stats } = model
  const projectName = (id: string) => model.projectProgress.find((item) => item.project.id === id)?.project.name ?? 'Unknown'

  return (
    <div className="space-y-6">
      <PageHeader
        title={isAdmin ? 'Team dashboard' : `Hi ${user.name.split(' ')[0]}, here is your work`}
        description={isAdmin ? 'Where every project and task stands today' : 'Tasks assigned to you'}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isAdmin ? (
          <>
            <StatCard label="Active projects" value={model.activeProjects} icon={FolderKanban} hint={`${model.projectProgress.length} in total`} />
            <StatCard label="Open tasks" value={stats.open} icon={ListChecks} hint={`${stats.total} in total`} />
            <StatCard label="Overdue" value={stats.overdue} icon={AlertTriangle} tone="warning" hint="Not done, past their due date" />
            <StatCard label="Completion rate" value={`${stats.completionRate}%`} icon={Percent} hint={`${stats.done} of ${stats.total} done`} />
          </>
        ) : (
          <>
            <StatCard label="My open tasks" value={stats.open} icon={ListChecks} hint={`${stats.total} assigned in total`} />
            <StatCard label={`Due in ${DUE_SOON_DAYS} days`} value={stats.dueSoon} icon={CalendarClock} hint="Including today" />
            <StatCard label="Overdue" value={stats.overdue} icon={AlertTriangle} tone="warning" hint="Not done, past their due date" />
            <StatCard label="Completed" value={stats.done} icon={CheckCircle2} hint={`${stats.completionRate}% of my tasks`} />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarChartCard title={isAdmin ? 'Tasks by status' : 'My tasks by status'} unit="tasks" data={model.byStatus} />
        <BarChartCard
          title={isAdmin ? 'Tasks by priority' : 'My tasks by priority'}
          unit="tasks"
          data={model.byPriority.map((item) => ({ ...item, color: PRIORITY_COLORS[item.key] }))}
        />
      </div>

      {isAdmin && <BarChartCard title="Open tasks per person" unit="open tasks" data={model.workload} direction="horizontal" />}

      <div className="grid gap-4 lg:grid-cols-2">
        <DeadlineList
          title={`Due in the next ${DUE_SOON_DAYS} days`}
          tasks={model.upcoming}
          today={today}
          kind="upcoming"
          emptyText="Nothing due soon."
          projectName={projectName}
        />
        <DeadlineList title="Overdue" tasks={model.overdue} today={today} kind="overdue" emptyText="Nothing overdue. Nice." projectName={projectName} />
      </div>

      <ProjectProgressList items={model.projectProgress} />
    </div>
  )
}
