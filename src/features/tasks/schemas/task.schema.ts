import { z } from 'zod'
import { TASK_PRIORITIES, TASK_STATUSES } from '../types/task.types'

export const taskSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(80, 'Title must be 80 characters or fewer'),
  description: z.string().trim().max(300, 'Description must be 300 characters or fewer'),
  projectId: z.string().min(1, 'Choose a project'),
  assigneeId: z.string().min(1, 'Choose an assignee'),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(TASK_PRIORITIES),
  dueDate: z.string().min(1, 'Pick a due date'),
})

export type TaskFormValues = z.infer<typeof taskSchema>
