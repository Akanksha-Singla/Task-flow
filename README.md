# TaskFlow

Project and task management dashboard built to demonstrate React with best practices.
Stack: React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, JSON Server.

## Run it

```bash
npm install
npm start        # resets the database, then runs JSON Server (3001) and Vite (5173)
```

Or in two terminals: `npm run api` and `npm run dev`. `npm run api:reset` restores the seed data.

JSON Server is pinned to 0.17.4 on purpose: v1 changed the pagination and filter syntax this app uses.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@demo.dev | admin123 |
| User | rahul@demo.dev | user123 |

Login is demo-only: JSON Server cannot verify passwords, so the browser compares them. A real app does this on the server.

## Day 6 status

- Two dashboards on one page: the **Admin** sees team-wide numbers (active projects, open tasks, overdue, completion rate, tasks per status and priority, open tasks per person); a **User** sees only their own tasks
- Both show "due in the next 7 days", overdue tasks and project progress
- Charts use Recharts (one reusable `BarChartCard`); every chart has a hidden data table for screen readers and tooltips for exact values
- All numbers come from pure functions in `features/dashboard/utils/stats.ts` and are derived from query data inside one `useMemo`, never stored in state or hardcoded
- The dashboard route is lazy-loaded (`React.lazy` + `Suspense`), so Recharts is downloaded only when the dashboard opens
- `npm run api:reset` now shifts the seed dates to "today", so overdue and due-soon lists always look realistic when you demo

## Day 5 status

- Tasks page: search by title, filters (status, priority, assignee, project), sorting (due date, priority, title, newest) and pagination (8 per page)
- Filters live in the URL (`/tasks?status=review&sort=priority&page=2`): refresh, Back and shared links keep the same view; invalid values fall back to defaults
- JSON Server does the filtering (`title_like`, `_sort`, `_page`, `_limit`, `X-Total-Count`), so only one page is fetched; each filter combination is cached by TanStack Query, and `keepPreviousData` avoids a flash while the next page loads
- Search is debounced (`useDebouncedValue`): one request after the user pauses typing, not one per keystroke
- Role rule still applies: a User can only ever query projects they belong to, even with a hand-edited `?project=` link
- Changing a filter returns to page 1; a page number that no longer exists moves to the last page

## Day 4 status

- Tasks CRUD: Tasks page (all tasks you may see), "Add task" on a project page, edit and delete from both
- One `TaskFormDialog` for create and edit; Zod schema in `features/tasks/schemas`; assignee choices follow the selected project's members
- Roles: Admin creates, deletes, reassigns and edits any task; a User can edit only tasks assigned to them (status, priority, due date, text) and cannot move or reassign them
- `priorityRank` (1 to 4) is saved with every task so JSON Server can sort by priority on Day 5
- Any task change refreshes the task list, the project page and the project progress bars (`invalidateQueries` on the `tasks` key)
- Note: JSON Server has no server-side rules, so permissions are enforced in the UI and in the submit handler only; a real backend must enforce them too

## Day 3 status

- Projects CRUD: create, edit and delete without a page reload (TanStack Query mutations + `invalidateQueries`)
- Project form uses React Hook Form with a Zod schema (`features/projects/schemas`); the form type comes from `z.infer`
- `Modal` renders through a portal (Escape, backdrop click, focus restore); `useConfirm()` is a Promise-based confirm dialog built on Context + `useReducer`
- Project details page with progress, members and a read-only task table; 404 for a missing project, 403 for a non-member
- Role rules: only Admins see New / Edit / Delete; a User sees only projects they are a member of
- Deleting a project also deletes its tasks and activity entries (JSON Server `_dependent`)

## Day 2 status

- Redux Toolkit store with an `auth` slice; the session is saved to `localStorage` (never the password)
- Login page, logout (clears the query cache), redirect back to the page you were trying to open
- `ProtectedRoute` guards routes by login and role; users get a 403 page inside the layout
- `can(user, action, context)` is the single permission check; `usePermission` and `<Can>` use it
- Sidebar items depend on role (Manage team is Admin-only)

## Day 1 status

- App shell with sidebar, routes for every page, error boundary around the page area
- `/crash-test` demonstrates the error boundary (the sidebar keeps working)
- Projects page reads from JSON Server with loading, error (with Retry) and empty states

## Structure

```text
src/
  app/        router, providers, layouts
  config/     env, api client (one ApiError type for every failure)
  features/   one folder per feature: api, hooks, components, pages, types
  shared/     reusable UI and helpers used by more than one feature
mock/         db.seed.json (committed) and db.json (working copy, gitignored)
```

Data flows one way: page -> hook (`useProjects`) -> api service (`projectsApi`) -> JSON Server.
