import { ApiError, apiRequest } from '@/config/api-client'
import type { AuthUser, LoginCredentials, UserRecord } from '../types/auth.types'

/**
 * DEMO ONLY. A real backend would check the password on the server and return a token.
 * JSON Server cannot do that, so we look the user up by email and compare in the browser.
 */
export const authApi = {
  async login({ email, password }: LoginCredentials): Promise<AuthUser> {
    const matches = await apiRequest<UserRecord[]>(`/users?email=${encodeURIComponent(email.trim().toLowerCase())}`)
    const record = matches[0]

    // One message for both "no such user" and "wrong password", so we do not reveal which emails exist.
    if (!record || record.password !== password) {
      throw new ApiError('Incorrect email or password.', 401)
    }

    // Strip the password before it goes anywhere near Redux or localStorage.
    const { password: _password, ...user } = record
    return user
  },
}
