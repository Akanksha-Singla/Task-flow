import { cloneElement, useId, type ReactElement } from 'react'

type FormFieldProps = {
  label: string
  error?: string
  hint?: string
  /** A single input, select or textarea. FormField wires id and aria props onto it. */
  children: ReactElement<{ id?: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }>
}

/** Label + control + error message, linked for screen readers with useId. */
export function FormField({ label, error, hint, children }: FormFieldProps) {
  const id = useId()
  const messageId = `${id}-msg`
  const message = error ?? hint

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': message ? messageId : undefined,
      })}
      {message && (
        <p id={messageId} role={error ? 'alert' : undefined} className={error ? 'text-sm text-red-700' : 'text-sm text-slate-500'}>
          {message}
        </p>
      )}
    </div>
  )
}

/** Shared input styling so every form looks the same. */
export const inputClass =
  'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-brand-600 aria-[invalid=true]:border-red-600'
