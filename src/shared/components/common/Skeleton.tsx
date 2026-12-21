import { cn } from '@/shared/lib/cn'

type SkeletonProps = { className?: string }

/** A grey pulsing block. Compose several to mimic the shape of the content that is loading. */
export function Skeleton({ className }: SkeletonProps) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-lg bg-slate-200', className)} />
}

/** Skeleton shaped like a grid of cards, reused by list pages while their data loads. */
export function CardGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-4 rounded-2xl border border-line bg-white p-5">
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-2 w-full" />
        </div>
      ))}
    </div>
  )
}
