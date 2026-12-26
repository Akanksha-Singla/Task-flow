import { lazy, Suspense } from 'react'
import { PageSkeleton } from '@/shared/components/common/Skeleton'

/**
 * Code splitting: the dashboard (and the Recharts library with it) is downloaded only when someone opens it,
 * so the first load of the app stays small. Suspense shows a skeleton while that chunk arrives.
 * React.lazy needs a default export, so the named export is re-exposed as `default` here.
 */
const DashboardPage = lazy(() => import('./DashboardPage').then((module) => ({ default: module.DashboardPage })))

export function DashboardRoute() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DashboardPage />
    </Suspense>
  )
}
