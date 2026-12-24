import { useEffect, useState } from 'react'

/**
 * Returns `value`, but only after it has stopped changing for `delayMs`.
 * Used for the search box: we want one request after the user pauses typing, not one per keystroke.
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    // Cleanup runs before the next effect: typing again cancels the pending update.
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
