# Task-flow
Task Management app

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
