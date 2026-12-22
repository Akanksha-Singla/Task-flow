import { useCallback, useMemo, useReducer, useRef, type ReactNode } from 'react'
import { Button } from '@/shared/components/ui/Button'
import { Modal } from '@/shared/components/ui/Modal'
import { ConfirmContext, type ConfirmFn, type ConfirmOptions } from './confirm-context'

type State = { open: false } | ({ open: true } & ConfirmOptions)
type Action = { type: 'ask'; options: ConfirmOptions } | { type: 'close' }

/** useReducer fits here: two named transitions (ask, close) on one small state object. */
function reducer(_state: State, action: Action): State {
  return action.type === 'ask' ? { open: true, ...action.options } : { open: false }
}

/**
 * One confirm dialog for the whole app. Any component calls:
 *   const confirm = useConfirm()
 *   if (await confirm({ title, message })) { ...delete }
 * The Promise resolves true (confirmed) or false (cancelled / Escape / backdrop).
 */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { open: false })
  // The pending Promise's resolve function is not UI, so it lives in a ref, not state.
  const resolveRef = useRef<((value: boolean) => void) | null>(null)

  const confirm = useCallback<ConfirmFn>((options) => {
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve
      dispatch({ type: 'ask', options })
    })
  }, [])

  function settle(answer: boolean) {
    resolveRef.current?.(answer)
    resolveRef.current = null
    dispatch({ type: 'close' })
  }

  const value = useMemo(() => confirm, [confirm])

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      {state.open && (
        <Modal title={state.title} onClose={() => settle(false)}>
          <p className="mb-6 text-slate-600">{state.message}</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => settle(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => settle(true)}>
              {state.confirmLabel ?? 'Confirm'}
            </Button>
          </div>
        </Modal>
      )}
    </ConfirmContext.Provider>
  )
}
