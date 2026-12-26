import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { DashboardRoute } from '@/features/dashboard/pages/DashboardRoute'
import { BoardPage } from '@/features/kanban/pages/BoardPage'
import { ProjectDetailsPage } from '@/features/projects/pages/ProjectDetailsPage'
import { ProjectsPage } from '@/features/projects/pages/ProjectsPage'
import { SettingsPage } from '@/features/settings/pages/SettingsPage'
import { TasksPage } from '@/features/tasks/pages/TasksPage'
import { TeamPage } from '@/features/team/pages/TeamPage'
import { CrashTestPage } from '@/shared/components/common/CrashTestPage'
import { NotFoundPage } from '@/shared/components/common/NotFoundPage'
import { PlaceholderPage } from '@/shared/components/common/PlaceholderPage'
import { AppLayout } from './layouts/AppLayout'

/**
 * Route tree. Guards are nested layout routes:
 *   ProtectedRoute            -> must be logged in, otherwise redirect to /login
 *     AppLayout               -> sidebar + page area
 *       ProtectedRoute admin  -> must also be an Admin, otherwise the 403 page shows inside the layout
 */
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: <DashboardRoute /> },
          { path: 'projects', element: <ProjectsPage /> },
          { path: 'projects/:projectId', element: <ProjectDetailsPage /> },
          { path: 'tasks', element: <TasksPage /> },
          { path: 'board', element: <BoardPage /> },
          { path: 'team', element: <TeamPage /> },
          {
            element: <ProtectedRoute allowedRoles={['admin']} />,
            children: [{ path: 'team/manage', element: <PlaceholderPage title="Manage team" builtOn="Day 8" /> }],
          },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'crash-test', element: <CrashTestPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
