import type { AuthUser } from '../types/auth.types'

export type Action =
  | 'project:create'
  | 'project:edit'
  | 'project:delete'
  | 'task:create'
  | 'task:delete'
  | 'task:assign'
  | 'task:edit'
  | 'task:changeStatus'
  | 'team:manage'

/** Extra facts some rules need. "Can this user edit THIS task?" depends on who the task belongs to. */
export interface PermissionContext {
  task?: { assigneeId: string }
}

// Actions only an Admin may do.
const ADMIN_ONLY: ReadonlySet<Action> = new Set<Action>([
  'project:create',
  'project:edit',
  'project:delete',
  'task:create',
  'task:delete',
  'task:assign',
  'team:manage',
])

/**
 * The single answer to "may this user do this?". Routes, buttons and drag-and-drop all call it,
 * so the rules live in one place and can be tested as a table.
 * Rules: Admin may do everything. A User may edit and change the status of their OWN tasks only.
 */
export function can(user: AuthUser | null, action: Action, context: PermissionContext = {}): boolean {
  if (!user) return false
  if (user.role === 'admin') return true
  if (ADMIN_ONLY.has(action)) return false

  // Remaining actions are task:edit and task:changeStatus: allowed on the user's own tasks.
  return context.task?.assigneeId === user.id
}
