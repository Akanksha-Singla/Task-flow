import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { authApi } from '../api/auth.api'
import { loggedIn, loggedOut } from '../store/authSlice'

/** The logged-in user, or null. Components read the user through this hook, never from the store directly. */
export function useCurrentUser() {
  return useAppSelector((state) => state.auth.user)
}

/**
 * Login is a mutation (it changes state on the "server"), so it uses useMutation, not useQuery.
 * On success we put the user in Redux. LoginPage notices the user and redirects, so this hook
 * has one job only: log in.
 */
export function useLogin() {
  const dispatch = useAppDispatch()

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (user) => {
      dispatch(loggedIn(user))
    },
  })
}

export function useLogout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return () => {
    dispatch(loggedOut())
    // Without this the next person to log in could briefly see the previous user's cached data.
    queryClient.clear()
    void navigate('/login', { replace: true })
  }
}
