import { z } from 'zod'
import { PROJECT_STATUSES } from '../types/project.types'

/**
 * One schema = validation rules AND the TypeScript type of the form (via z.infer).
 * React Hook Form runs it through zodResolver on every submit.
 */
export const projectSchema = z
  .object({
    name: z.string().trim().min(3, 'Name must be at least 3 characters').max(60, 'Name must be 60 characters or fewer'),
    description: z.string().trim().max(240, 'Description must be 240 characters or fewer'),
    status: z.enum(PROJECT_STATUSES),
    startDate: z.string().min(1, 'Pick a start date'),
    deadline: z.string().min(1, 'Pick a deadline'),
    memberIds: z.array(z.string()).min(1, 'Select at least one member'),
  })
  .refine((data) => !data.startDate || !data.deadline || data.deadline >= data.startDate, {
    message: 'Deadline cannot be before the start date',
    path: ['deadline'],
  })

export type ProjectFormValues = z.infer<typeof projectSchema>
