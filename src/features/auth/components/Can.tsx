import type { ReactNode } from 'react'
import { usePermission } from '../hooks/usePermission'
import type { Action, PermissionContext } from '../utils/permissions'

type CanProps = {
  action: Action
  context?: PermissionContext
  children: ReactNode
  /** Shown instead when the user may not. Defaults to nothing. */
  fallback?: ReactNode
}

/** Declarative role-based UI: <Can action="project:create"><button>New project</button></Can> */
export function Can({ action, context, children, fallback = null }: CanProps) {
  const allowed = usePermission()
  return <>{allowed(action, context) ? children : fallback}</>
}
