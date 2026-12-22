import type { AuthUser } from '@/features/auth/types/auth.types'

/** A team member as shown in lists and pickers. Same as AuthUser: it never carries the password. */
export type TeamMember = AuthUser
