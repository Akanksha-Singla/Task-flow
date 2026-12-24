import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DEFAULT_FILTERS, defaultOrder, parseFilters, toSearchParams, type TaskFilters } from '../utils/taskFilters'

/**
 * Filter state lives in the URL (?status=review&sort=priority&page=2), not in useState:
 * - refresh, Back/Forward and copy-paste links all keep the same view
 * - there is one source of truth, so the toolbar and the list can never disagree
 */
export function useTaskFilters() {
  const [params, setParams] = useSearchParams()
  const filters = parseFilters(params)
  const serialized = params.toString()

  const update = useCallback(
    (changes: Partial<TaskFilters>) => {
      setParams(
        (current) => {
          const previous = parseFilters(current)
          const next = { ...previous, ...changes }
          // Changing any filter or sort goes back to page 1; only an explicit page change keeps the page.
          if (!('page' in changes)) next.page = 1
          if ('sort' in changes && !('order' in changes) && changes.sort) next.order = defaultOrder(changes.sort)
          return toSearchParams(next)
        },
        // Typing and filtering should not fill the Back button with one entry per keystroke.
        { replace: true },
      )
    },
    [setParams],
  )

  const clear = useCallback(() => setParams(toSearchParams({ ...DEFAULT_FILTERS, sort: filters.sort, order: filters.order }), { replace: true }), [setParams, filters.sort, filters.order])

  return { filters, update, clear, serialized }
}
