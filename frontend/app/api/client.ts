import type { ApiError } from '#shared/types'

export class MockApiError extends Error implements ApiError {
  status: number
  errors?: Record<string, string[]>

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string[]>,
  ) {
    super(message)
    this.name = 'MockApiError'
    this.status = status
    this.errors = errors
  }
}

export function useMocks(): boolean {
  const config = useRuntimeConfig()
  const value = config.public.useMocks as boolean | string
  return value !== false && value !== 'false'
}

export function apiBase(): string {
  const config = useRuntimeConfig()
  return String(config.public.apiBase || '/')
}

export function fileUrl(file: File | null, fallback = ''): string {
  if (!file) return fallback
  if (import.meta.client) return URL.createObjectURL(file)
  return fallback
}

export function toFormData(payload: Record<string, unknown>): FormData {
  const form = new FormData()

  for (const [key, value] of Object.entries(payload)) {
    if (value === null || value === undefined) continue

    if (typeof File !== 'undefined' && value instanceof File) {
      form.append(key, value)
    }
    else if (Array.isArray(value)) {
      form.append(key, value.join(','))
    }
    else {
      form.append(key, String(value))
    }
  }

  return form
}

export function notFound(what: string): never {
  throw new MockApiError(404, `${what} not found`)
}

export function unauthorized(message = 'Unauthenticated.'): never {
  throw new MockApiError(401, message)
}
