import { apiRequest } from '@/config/api-client'
import type { UserRecord } from '@/features/auth/types/auth.types'
import type { TeamMember } from '../types/user.types'

export const usersApi = {
  /** The mock DB stores demo passwords, so strip them here and nothing else ever sees them. */
  getAll: async (): Promise<TeamMember[]> => {
    const records = await apiRequest<UserRecord[]>('/users')
    return records.map(({ password: _password, ...member }) => member)
  },
}
