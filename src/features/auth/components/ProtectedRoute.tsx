import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ForbiddenPage } from '@/shared/components/common/ForbiddenPage'
import { useCurrentUser } from '../hooks/useAuth'
import type { Role } from '../types/auth.types'

type ProtectedRouteProps = {
  /** If set, only these roles may see the child routes. Everyone else gets the 403 page. */
  allowedRoles?: Role[]
}

/**
 * A layout route with no UI of its own: it decides whether to render its children (<Outlet />),
 * send the visitor to /login, or show a 403.
 */
export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const user = useCurrentUser()
  const location = useLocation()

  if (!user) {
    // `state.from` remembers where they were going, so login can send them back later.
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <ForbiddenPage />
  }

  return <Outlet />
}
