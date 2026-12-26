import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

type StatCardProps = {
  label: string
  value: string | number
  hint?: string
  icon: LucideIcon
  /** "warning" is used for numbers that need attention, such as overdue tasks. */
  tone?: 'default' | 'warning'
}

export function StatCard({ label, value, hint, icon: Icon, tone = 'default' }: StatCardProps) {
  const warning = tone === 'warning' && Number(value) > 0
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-slate-600">{label}</p>
        <span className={cn('flex h-9 w-9 items-center justify-center rounded-lg', warning ? 'bg-red-50 text-red-700' : 'bg-brand-50 text-brand-700')}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className={cn('mt-3 text-[28px] font-semibold leading-none tracking-tight', warning && 'text-red-700')}>{value}</p>
      {hint && <p className="mt-2 text-sm text-slate-500">{hint}</p>}
    </div>
  )
}
