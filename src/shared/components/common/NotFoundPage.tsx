import { Link } from 'react-router-dom'
import { PageHeader } from './PageHeader'

export function NotFoundPage() {
  return (
    <div className="space-y-5">
      <PageHeader title="Page not found" description="That address does not exist in TaskFlow." />
      <Link to="/dashboard" className="inline-flex min-h-11 items-center font-medium text-brand-700 underline">
        Back to dashboard
      </Link>
    </div>
  )
}
