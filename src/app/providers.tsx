import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'

/**
 * All app-wide providers in one place. Day 2 adds the Redux <Provider> here.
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
            refetchOnWindowFocus: false,//Normally, React Query might refetch stale queries when the browser tab becomes active again.
                                        //This setting disables that behavior.

          },
        },
      }),
  )
  //Any descendant component can then use React Query hooks
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
