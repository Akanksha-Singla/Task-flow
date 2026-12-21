// One place that reads environment variables, so the rest of the app never touches import.meta.env.
export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
} as const
