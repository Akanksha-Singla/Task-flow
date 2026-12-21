import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthUser } from '../types/auth.types'
import { loadSession } from '../utils/session'

interface AuthState {
  user: AuthUser | null
}

// The store starts from whatever session is saved, so a page refresh keeps you logged in.
const initialState: AuthState = { user: loadSession() }

/**
 * A slice = state + the reducers that change it + the actions generated from them.
 * Reducers look like they mutate state, but Redux Toolkit uses Immer under the hood,
 * so the real state is never mutated: Immer produces a new copy.
 */
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedIn(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload
    },
    loggedOut(state) {
      state.user = null
    },
  },
})

export const { loggedIn, loggedOut } = authSlice.actions
export const authReducer = authSlice.reducer
