import { env } from './env'

/**
 * Every failed request becomes an ApiError, so components and hooks handle
 * ONE error shape instead of a mix of network errors and HTTP statuses.
 */
export class ApiError extends Error {
  readonly status: number | null

  constructor(message: string, status: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & { body?: unknown }

async function send(path: string, options: RequestOptions): Promise<Response> {
  const { body, headers, ...rest } = options

  let response: Response
  try {
    response = await fetch(`${env.apiUrl}${path}`, {
      ...rest,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    // fetch only rejects when the network request itself fails (server down, offline).
    throw new ApiError('Cannot reach the server. Is JSON Server running on port 3001?')
  }

  if (!response.ok) {
    throw new ApiError(`Request failed with status ${response.status}`, response.status)
  }

  return response
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await send(path, options)
  return (await response.json()) as T
}

export interface Page<T> {
  items: T[]
  /** Total matches across ALL pages, from JSON Server's X-Total-Count header. */
  total: number
}

/** For list endpoints called with _page and _limit: returns the page AND how many items exist in total. */
export async function apiRequestPage<T>(path: string): Promise<Page<T>> {
  const response = await send(path, {})
  const items = (await response.json()) as T[]
  const total = Number(response.headers.get('X-Total-Count') ?? items.length)
  return { items, total: Number.isFinite(total) ? total : items.length }
}
