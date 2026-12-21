import { useState } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Settings,
  UserCog,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useCurrentUser, useLogout } from '@/features/auth/hooks/useAuth'
import { usePermission } from '@/features/auth/hooks/usePermission'
import type { Action } from '@/features/auth/utils/permissions'
import { ErrorState } from '@/shared/components/common/ErrorState'
import { cn } from '@/shared/lib/cn'

// `requires` is a permission: items with it only show for users who pass can(user, requires).
type NavItem = { to: string; label: string; icon: LucideIcon; requires?: Action }

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
  { to: '/board', label: 'Kanban board', icon: CheckSquare },
  { to: '/team', label: 'Team', icon: Users },
  { to: '/team/manage', label: 'Manage team', icon: UserCog, requires: 'team:manage' },
  { to: '/settings', label: 'Settings', icon: Settings },
]

/**
 * The shell every logged-in page lives in: sidebar + content area.
 * The error boundary wraps only the page, so a crash in one page leaves the sidebar usable.
 */
export function AppLayout() {
  // Local UI state: only this component cares whether the mobile menu is open.
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const user = useCurrentUser()
  const logout = useLogout()
  const allowed = usePermission()
  const visibleNav = NAV_ITEMS.filter((item) => !item.requires || allowed(item.requires))

  return (
    <div className="flex min-h-screen">
      <aside
        id="sidebar"
        className={cn(
          'fixed inset-y-0 left-0 z-20 w-60 flex-col bg-sidebar p-3 text-slate-300 lg:static lg:flex',
          menuOpen ? 'flex' : 'hidden',
        )}
      >
        <div className="flex items-center gap-2.5 px-2.5 pb-6 pt-1 text-[15px] font-semibold text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600">
            <CheckSquare className="h-4 w-4" aria-hidden="true" />
          </span>
          TaskFlow
        </div>
        <nav aria-label="Main" className="flex flex-col gap-0.5">
          {visibleNav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center gap-3 rounded-lg px-2.5 font-medium hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-indigo-300',
                  isActive && 'bg-brand-600 text-white hover:bg-brand-600',
                )
              }
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-2 pt-6">
          <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
            <p className="font-medium text-white">{user?.name}</p>
            <p className="text-xs capitalize text-slate-400">{user?.role}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 font-medium hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-indigo-300"
          >
            <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line bg-white px-4 py-2 lg:hidden">
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="sidebar"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-line"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="font-semibold">TaskFlow</span>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {/* resetKeys: navigating to another page clears the error, so the user is never stuck. */}
          <ErrorBoundary
            resetKeys={[pathname]}
            fallbackRender={({ error, resetErrorBoundary }) => (
              <ErrorState
                title="This page crashed"
                message={error instanceof Error ? error.message : 'Unexpected error'}
                onRetry={resetErrorBoundary}
              />
            )}
          >
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
