import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { Project } from '@/features/projects/types/project.types'
import type { TeamMember } from '@/features/team/types/user.types'
import { Button } from '@/shared/components/ui/Button'
import { FormField, inputClass } from '@/shared/components/ui/FormField'
import { taskSchema, type TaskFormValues } from '../schemas/task.schema'
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_LABEL,
  TASK_STATUSES,
  TASK_STATUS_LABEL,
} from '../types/task.types'

type TaskFormProps = {
  defaultValues: TaskFormValues
  projects: Project[]
  members: TeamMember[]
  /** A User editing their own task cannot move it to another project or reassign it, so those fields are read-only. */
  lockAssignment: boolean
  submitLabel: string
  serverError?: string
  onSubmit: (values: TaskFormValues) => Promise<unknown>
  onCancel: () => void
}

export function TaskForm({ defaultValues, projects, members, lockAssignment, submitLabel, serverError, onSubmit, onCancel }: TaskFormProps) {
  const {
    register,
    handleSubmit,
    setFocus,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({ resolver: zodResolver(taskSchema), defaultValues })

  // useWatch re-renders this form when the project changes, so the assignee list can follow it.
  const projectId = useWatch({ control, name: 'projectId' })
  const assigneeId = useWatch({ control, name: 'assigneeId' })
  const project = projects.find((item) => item.id === projectId)
  const assignable = members.filter((member) => project?.memberIds.includes(member.id))

  useEffect(() => {
    setFocus('title')
  }, [setFocus])

  // If the admin switches project and the chosen assignee is not in the new project, clear the choice.
  useEffect(() => {
    if (!lockAssignment && assigneeId && project && !project.memberIds.includes(assigneeId)) {
      setValue('assigneeId', '')
    }
  }, [lockAssignment, assigneeId, project, setValue])

  return (
    <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="space-y-4">
      <FormField label="Title" error={errors.title?.message}>
        <input type="text" className={inputClass} placeholder="e.g. Build checkout form" {...register('title')} />
      </FormField>

      <FormField label="Description" error={errors.description?.message}>
        <textarea rows={3} className={`${inputClass} py-2`} {...register('description')} />
      </FormField>

      {lockAssignment ? (
        <dl className="grid gap-3 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Project</dt>
            <dd className="font-medium">{project?.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Assignee</dt>
            <dd className="font-medium">{members.find((member) => member.id === assigneeId)?.name}</dd>
          </div>
        </dl>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Project" error={errors.projectId?.message}>
            <select className={inputClass} {...register('projectId')}>
              <option value="">Select a project</option>
              {projects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Assignee" error={errors.assigneeId?.message} hint={project ? undefined : 'Pick a project first'}>
            <select className={inputClass} disabled={!project} {...register('assigneeId')}>
              <option value="">Select an assignee</option>
              {assignable.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Status" error={errors.status?.message}>
          <select className={inputClass} {...register('status')}>
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {TASK_STATUS_LABEL[status]}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Priority" error={errors.priority?.message}>
          <select className={inputClass} {...register('priority')}>
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {TASK_PRIORITY_LABEL[priority]}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Due date" error={errors.dueDate?.message}>
          <input type="date" className={inputClass} {...register('dueDate')} />
        </FormField>
      </div>

      {serverError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
          {serverError}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
