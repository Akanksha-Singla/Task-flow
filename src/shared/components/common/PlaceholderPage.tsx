import { PageHeader } from './PageHeader'

type PlaceholderPageProps = { title: string; builtOn: string }

/** Stands in for pages we have not built yet, so every route already works on Day 1. */
export function PlaceholderPage({ title, builtOn }: PlaceholderPageProps) {
  return (
    <div className="space-y-5">
      <PageHeader title={title} description={`This page is built on ${builtOn}.`} />
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
        Coming soon
      </div>
    </div>
  )
}
