import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { BoardPage } from '@/features/kanban/pages/BoardPage'
import { ProjectsPage } from '@/features/projects/pages/ProjectsPage'
import { SettingsPage } from '@/features/settings/pages/SettingsPage'
import { TasksPage } from '@/features/tasks/pages/TasksPage'
import { TeamPage } from '@/features/team/pages/TeamPage'
import { CrashTestPage } from '@/shared/components/common/CrashTestPage'
import { NotFoundPage } from '@/shared/components/common/NotFoundPage'
import { AppLayout } from './layouts/AppLayout'

// Day 2 wraps the AppLayout route in <ProtectedRoute> so only logged-in users get in.
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'tasks', element: <TasksPage /> },
      { path: 'board', element: <BoardPage /> },
      { path: 'team', element: <TeamPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'crash-test', element: <CrashTestPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
