export type Role = 'admin' | 'user'

/** The user as stored in the session. It never contains the password. */
export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
  jobTitle: string
}

/** The user record as JSON Server stores it, including the demo password. Only auth.api.ts uses this. */
export interface UserRecord extends AuthUser {
  password: string
}

export interface LoginCredentials {
  email: string
  password: string
}
