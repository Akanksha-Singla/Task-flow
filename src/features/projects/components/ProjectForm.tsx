import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/shared/components/ui/Button'
import { FormField, inputClass } from '@/shared/components/ui/FormField'
import type { TeamMember } from '@/features/team/types/user.types'
import { projectSchema, type ProjectFormValues } from '../schemas/project.schema'
import { PROJECT_STATUSES, PROJECT_STATUS_LABEL } from '../types/project.types'

type ProjectFormProps = {
  defaultValues: ProjectFormValues
  members: TeamMember[]
  submitLabel: string
  /** Error from the server after submit, shown above the buttons. */
  serverError?: string
  onSubmit: (values: ProjectFormValues) => Promise<unknown>
  onCancel: () => void
}

/**
 * React Hook Form keeps field values in refs (uncontrolled inputs), so typing does not re-render
 * the whole form. zodResolver runs projectSchema on submit and fills `errors`.
 */
export function ProjectForm({ defaultValues, members, submitLabel, serverError, onSubmit, onCancel }: ProjectFormProps) {
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({ resolver: zodResolver(projectSchema), defaultValues })

  // The form mounts after the member list loads, after Modal's own focus step, so focus the first field here.
  useEffect(() => {
    setFocus('name')
  }, [setFocus])

  return (
    <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="space-y-4">
      <FormField label="Name" error={errors.name?.message}>
        <input type="text" className={inputClass} placeholder="e.g. Payments Revamp" {...register('name')} />
      </FormField>

      <FormField label="Description" error={errors.description?.message}>
        <textarea rows={3} className={`${inputClass} py-2`} placeholder="What is this project about?" {...register('description')} />
      </FormField>

      <FormField label="Status" error={errors.status?.message}>
        <select className={inputClass} {...register('status')}>
          {PROJECT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {PROJECT_STATUS_LABEL[status]}
            </option>
          ))}
        </select>
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Start date" error={errors.startDate?.message}>
          <input type="date" className={inputClass} {...register('startDate')} />
        </FormField>
        <FormField label="Deadline" error={errors.deadline?.message}>
          <input type="date" className={inputClass} {...register('deadline')} />
        </FormField>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Members</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {members.map((member) => (
            <label key={member.id} className="flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 px-3">
              <input type="checkbox" value={member.id} className="h-4 w-4" {...register('memberIds')} />
              <span>
                {member.name} <span className="text-slate-500">· {member.jobTitle}</span>
              </span>
            </label>
          ))}
        </div>
        {errors.memberIds && (
          <p role="alert" className="text-sm text-red-700">
            {errors.memberIds.message}
          </p>
        )}
      </fieldset>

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
