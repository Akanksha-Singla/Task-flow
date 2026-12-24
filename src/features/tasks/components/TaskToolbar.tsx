import { ArrowDownAZ, ArrowUpAZ, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Project } from '@/features/projects/types/project.types'
import type { TeamMember } from '@/features/team/types/user.types'
import { Button } from '@/shared/components/ui/Button'
import { inputClass } from '@/shared/components/ui/FormField'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_LABEL,
  TASK_STATUSES,
  TASK_STATUS_LABEL,
  type TaskPriority,
  type TaskStatus,
} from '../types/task.types'
import { SORT_FIELDS, SORT_LABEL, hasActiveFilters, type SortField, type TaskFilters } from '../utils/taskFilters'

type TaskToolbarProps = {
  filters: TaskFilters
  members: TeamMember[]
  projects: Project[]
  onChange: (changes: Partial<TaskFilters>) => void
  onClear: () => void
}

const selectClass = `${inputClass} sm:w-auto`

export function TaskToolbar({ filters, members, projects, onChange, onClear }: TaskToolbarProps) {
  // The text box is a local copy so typing feels instant; the URL (the real state) is updated after a pause.
  const [text, setText] = useState(filters.search)
  const debouncedText = useDebouncedValue(text, 300)
  const lastWritten = useRef(filters.search)

  useEffect(() => {
    if (debouncedText !== filters.search) {
      lastWritten.current = debouncedText
      onChange({ search: debouncedText.trim() })
    }
    // Only react to the debounced text; including filters.search would fight with the sync effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedText])

  // If the URL changes from outside (Clear filters, Back button), show it in the box.
  useEffect(() => {
    if (filters.search !== lastWritten.current) {
      lastWritten.current = filters.search
      setText(filters.search)
    }
  }, [filters.search])

  return (
    <div className="space-y-3" role="search" aria-label="Filter tasks">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search tasks by title"
            placeholder="Search tasks by title"
            value={text}
            onChange={(event) => setText(event.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>
        <div className="flex gap-2">
          <select
            aria-label="Sort by"
            value={filters.sort}
            onChange={(event) => onChange({ sort: event.target.value as SortField })}
            className={selectClass}
          >
            {SORT_FIELDS.map((field) => (
              <option key={field} value={field}>
                Sort: {SORT_LABEL[field]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onChange({ order: filters.order === 'asc' ? 'desc' : 'asc' })}
            aria-label={filters.order === 'asc' ? 'Sorted ascending, switch to descending' : 'Sorted descending, switch to ascending'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            {filters.order === 'asc' ? <ArrowUpAZ className="h-4 w-4" aria-hidden="true" /> : <ArrowDownAZ className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(event) => onChange({ status: event.target.value as TaskStatus | '' })}
          className={selectClass}
        >
          <option value="">All statuses</option>
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {TASK_STATUS_LABEL[status]}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(event) => onChange({ priority: event.target.value as TaskPriority | '' })}
          className={selectClass}
        >
          <option value="">All priorities</option>
          {TASK_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {TASK_PRIORITY_LABEL[priority]}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by assignee"
          value={filters.assigneeId}
          onChange={(event) => onChange({ assigneeId: event.target.value })}
          className={selectClass}
        >
          <option value="">All assignees</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by project"
          value={filters.projectId}
          onChange={(event) => onChange({ projectId: event.target.value })}
          className={selectClass}
        >
          <option value="">All projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        {hasActiveFilters(filters) && (
          <Button variant="secondary" onClick={onClear}>
            <X className="h-4 w-4" aria-hidden="true" /> Clear filters
          </Button>
        )}
      </div>
    </div>
  )
}
