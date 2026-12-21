import { can, type Action, type PermissionContext } from '../utils/permissions'
import { useCurrentUser } from './useAuth'

/** Returns a function: const allowed = usePermission(); allowed('task:edit', { task }). */
export function usePermission() {
  const user = useCurrentUser()
  return (action: Action, context?: PermissionContext) => can(user, action, context)
}
