import type { AuthUser } from '../types/auth.types'

const SESSION_KEY = 'taskflow.session'

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.email === 'string' &&
    typeof v.jobTitle === 'string' &&
    (v.role === 'admin' || v.role === 'user')
  )
}

/** Reads the saved session. Anything missing, corrupt or unexpected counts as "logged out". */
export function loadSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isAuthUser(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveSession(user: AuthUser | null): void {
  try {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // Storage can be blocked (private mode). The app still works, the session just will not survive a refresh.
  }
}
