import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ForbiddenPage() {
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border border-line bg-white p-10 text-center">
      <ShieldAlert className="h-9 w-9 text-amber-600" aria-hidden="true" />
      <h1 className="text-xl font-semibold">403: Access denied</h1>
      <p className="text-slate-600">You do not have permission to view this page. Ask an Admin if you need access.</p>
      <Link to="/dashboard" className="inline-flex min-h-11 items-center font-medium text-brand-700 underline">
        Back to dashboard
      </Link>
    </div>
  )
}
