import type { MutationMessage, Price } from '#shared/types'
import { clone, db, simulateLatency } from '#shared/mocks'
import { apiBase, notFound, useMocks } from './client'

export async function getPrices(): Promise<Price[]> {
  if (useMocks()) {
    await simulateLatency()
    return clone(db.prices)
  }

  return await $fetch<Price[]>('/prices', { baseURL: apiBase() })
}

/** `/basic` returns an array containing only the BSC row. */
export async function getBasicPrice(): Promise<Price | null> {
  if (useMocks()) {
    await simulateLatency()
    return clone(db.prices.find(price => price.code === 'BSC') ?? null)
  }

  const prices = await $fetch<Price[]>('/basic', { baseURL: apiBase() })
  return prices[0] ?? null
}

export async function updatePrice(
  id: number,
  amount: string,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const index = db.prices.findIndex(price => price.id === id)
    if (index === -1) notFound('Price')
    db.prices[index] = {
      ...db.prices[index]!,
      amount,
      updated_at: new Date().toISOString(),
    }
    return 'License Updated!'
  }

  return await $fetch<MutationMessage>(`/uprice/${id}`, {
    baseURL: apiBase(),
    method: 'POST',
    body: { amount },
  })
}
