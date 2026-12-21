import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  description?: string
  /** Right-aligned slot, usually a primary button. */
  actions?: ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-1">
        <h1 className="text-[22px] font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-slate-600">{description}</p>}
      </div>
      {actions}
    </div>
  )
}
