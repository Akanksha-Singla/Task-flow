import { useId, useState, type FormEvent } from 'react'
import { CheckSquare, Loader2 } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import { useCurrentUser, useLogin } from '../hooks/useAuth'

const DEMO_ACCOUNTS = [
  { label: 'Priya Menon', detail: 'Admin, full access', email: 'admin@demo.dev', password: 'admin123' },
  { label: 'Rahul Verma', detail: 'User, own tasks only', email: 'rahul@demo.dev', password: 'user123' },
]

type LocationState = { from?: { pathname: string } } | null

export function LoginPage() {
  // Controlled inputs: React state is the single source of truth for what is typed.
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const emailId = useId() // unique ids that match each <label> to its <input> for screen readers
  const passwordId = useId()

  const user = useCurrentUser()
  const location = useLocation()
  const login = useLogin()

  // Already logged in (or just logged in): go where they were headed, or to the dashboard.
  if (user) {
    const from = (location.state as LocationState)?.from?.pathname
    return <Navigate to={from ?? '/dashboard'} replace />
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // stop the browser from reloading the page
    login.mutate({ email, password })
  }

  return (
    <div className="flex min-h-screen flex-wrap">
      <section className="flex min-w-[320px] flex-[1.15_1_420px] flex-col justify-center gap-8 bg-sidebar p-8 text-white sm:p-16">
        <div className="flex items-center gap-2.5 text-base font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
            <CheckSquare className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          TaskFlow
        </div>
        <div className="space-y-3">
          <h1 className="max-w-md text-4xl font-semibold leading-tight tracking-tight">Ship projects without the chaos.</h1>
          <p className="max-w-sm text-[15px] leading-relaxed text-slate-300">
            Plan the work, assign it, and see where it is stuck before standup.
          </p>
        </div>
      </section>

      <section className="flex flex-[1_1_380px] items-center justify-center bg-white p-6">
        <div className="w-full max-w-sm space-y-5">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight">Welcome back</h2>
            <p className="text-slate-600">Sign in to your workspace</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor={emailId} className="text-xs font-medium">
                Email
              </label>
              <input
                id={emailId}
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm focus-visible:outline-2 focus-visible:outline-brand-600"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor={passwordId} className="text-xs font-medium">
                Password
              </label>
              <input
                id={passwordId}
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm focus-visible:outline-2 focus-visible:outline-brand-600"
              />
            </div>

            {login.isError && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-800">
                {login.error.message}
              </p>
            )}

            <button
              type="submit"
              disabled={login.isPending || !email || !password}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {login.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Sign in
            </button>
          </form>

          <div className="space-y-2.5">
            <p className="text-center text-xs text-slate-600">or use a demo account (fills the form)</p>
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setEmail(account.email)
                  setPassword(account.password)
                }}
                className="flex min-h-14 w-full flex-col items-start rounded-xl border border-line px-3 py-2 text-left hover:bg-slate-50"
              >
                <span className="font-semibold">{account.label}</span>
                <span className="text-slate-600">{account.detail}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
