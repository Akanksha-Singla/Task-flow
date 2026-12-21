import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  description: string
  /** Optional call to action, for example a "Create project" button. */
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="max-w-md text-slate-600">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
