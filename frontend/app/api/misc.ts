import type {
  ContactPayload,
  DonatePayload,
  MutationMessage,
  Stats,
} from '#shared/types'
import { simulateLatency, stats } from '#shared/mocks'
import { apiBase, useMocks } from './client'

export async function getStats(): Promise<Stats> {
  if (useMocks()) {
    await simulateLatency()
    return { ...stats }
  }

  return await $fetch<Stats>('/adminstats', { baseURL: apiBase() })
}

export async function sendContact(
  payload: ContactPayload,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    return `${payload.name} Your Message Was Sent!`
  }

  return await $fetch<MutationMessage>('/contact', {
    baseURL: apiBase(),
    method: 'POST',
    body: payload,
  })
}

export async function subscribeNewsletter(
  email: string,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    return 'You Are Now Subscribed!'
  }

  return await $fetch<MutationMessage>('/subscribe', {
    baseURL: apiBase(),
    method: 'POST',
    body: { email },
  })
}

export async function unsubscribe(email: string): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    return `${email} Has Been Removed From The Newsletter`
  }

  return await $fetch<MutationMessage>('/newsletter/cancel', {
    baseURL: apiBase(),
    method: 'POST',
    body: { email },
  })
}

export async function donate(
  payload: DonatePayload,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const method = payload.processor === 'mpesa' ? 'M-PESA' : 'PayPal'
    return `Donation of ${payload.amount} via ${method} received. Thank you!`
  }

  return await $fetch<MutationMessage>('/stkpush', {
    baseURL: apiBase(),
    query: {
      phone: payload.phone,
      amount: payload.amount,
      description: 'Donation',
    },
  })
}
