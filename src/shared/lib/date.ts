/** "2026-12-22" -> "22 Dec 2026". Adds T00:00:00 so the date is read as local time, not UTC. */
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
