import type { Paginated, PaginationLink } from '../types/api'

/** Fixed anchor for every fixture timestamp. Never uses the current clock. */
const FIXTURE_BASE = Date.UTC(2025, 10, 1, 9, 0, 0)

export function fixtureDate(daysAgo: number): string {
  return new Date(FIXTURE_BASE - daysAgo * 86_400_000).toISOString()
}

export function nextId(items: Array<{ id: number }>): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1
}

export function clone<T>(value: T): T {
  return structuredClone(value)
}

export const mockDelay = import.meta.server ? 0 : 250

export function simulateLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, mockDelay)
  })
}

export function paginate<T>(
  items: T[],
  page: number,
  perPage: number,
  path: string,
): Paginated<T> {
  const total = items.length
  const lastPage = Math.max(1, Math.ceil(total / perPage))
  const current = Math.min(Math.max(1, Math.floor(page) || 1), lastPage)
  const start = (current - 1) * perPage
  const data = items.slice(start, start + perPage)

  const url = (target: number | null) =>
    target === null ? null : `${path}?page=${target}`

  const pageLinks: PaginationLink[] = Array.from(
    { length: lastPage },
    (_, index) => ({
      url: url(index + 1),
      label: String(index + 1),
      active: index + 1 === current,
    }),
  )

  return {
    data,
    links: {
      first: url(1),
      last: url(lastPage),
      prev: current > 1 ? url(current - 1) : null,
      next: current < lastPage ? url(current + 1) : null,
    },
    meta: {
      current_page: current,
      from: data.length ? start + 1 : null,
      last_page: lastPage,
      links: pageLinks,
      path,
      per_page: perPage,
      to: data.length ? start + data.length : null,
      total,
    },
  }
}
