import { configureStore } from '@reduxjs/toolkit'
import { authReducer } from '@/features/auth/store/authSlice'
import { saveSession } from '@/features/auth/utils/session'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    // Later: ui (sidebar, preferences). Server data (tasks, projects) is NOT here, TanStack Query owns it.
  },
})

// Persist the session whenever it changes. Runs after every dispatched action.
let previousUser = store.getState().auth.user
store.subscribe(() => {
  const user = store.getState().auth.user
  if (user !== previousUser) {
    previousUser = user
    saveSession(user)
  }
})

// These two types are what make useAppSelector and useAppDispatch fully typed.
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
