import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { Provider } from 'react-redux'
import { ConfirmProvider } from '@/shared/components/confirm/ConfirmProvider'
import { store } from './store'

/**
 * All app-wide providers in one place.
 * Redux Provider is outermost: client state (who is logged in) is needed everywhere.
 * The QueryClient is created inside useState so it is created once per app, not on every render.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000, // data counts as fresh for 30s, so quick page switches do not refetch
            retry: 1, // one automatic retry, then show the error state
            refetchOnWindowFocus: false,
          },
        },
      }),
  )

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ConfirmProvider>{children}</ConfirmProvider>
      </QueryClientProvider>
    </Provider>
  )
}
