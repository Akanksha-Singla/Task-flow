import { apiRequest } from '@/config/api-client'
import type { Project } from '../types/project.types'

/** The only file in the projects feature that knows endpoint URLs. No React in here. */
export const projectsApi = {
  getAll: () => apiRequest<Project[]>('/projects'),
}
