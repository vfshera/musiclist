import { defineStore } from 'pinia'
import type { Price } from '#shared/types'
import { getBasicPrice, getPrices, updatePrice } from '~/api/prices'

export const useCatalogStore = defineStore('catalog', () => {
  const prices = ref<Price[]>([])
  const basicPrice = ref<Price | null>(null)
  const loading = ref(false)
  const loaded = ref(false)

  let pending: Promise<void> | null = null

  async function load(force = false) {
    if (loaded.value && !force) return
    if (pending) return pending

    loading.value = true
    pending = Promise.all([getPrices(), getBasicPrice()])
      .then(([all, basic]) => {
        prices.value = all
        basicPrice.value = basic
        loaded.value = true
      })
      .finally(() => {
        loading.value = false
        pending = null
      })

    return pending
  }

  async function savePrice(id: number, amount: string) {
    const message = await updatePrice(id, amount)
    const price = prices.value.find(item => item.id === id)
    if (price) price.amount = amount
    if (basicPrice.value?.id === id) basicPrice.value.amount = amount
    return message
  }

  function priceFor(code: Price['code']): Price | null {
    return prices.value.find(item => item.code === code) ?? null
  }

  return {
    prices,
    basicPrice,
    loading,
    loaded,
    load,
    savePrice,
    priceFor,
  }
})
