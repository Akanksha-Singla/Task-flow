type ProgressBarProps = { done: number; total: number; percent: number }

export function ProgressBar({ done, total, percent }: ProgressBarProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm text-slate-600">
        <span>
          {done} of {total} tasks done
        </span>
        <span>{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Project progress"
        className="h-2 overflow-hidden rounded-full bg-slate-100"
      >
        <div className="h-full rounded-full bg-brand-600 transition-[width]" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
