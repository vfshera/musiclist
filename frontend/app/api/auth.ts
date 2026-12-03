import type { LoginPayload, MutationMessage, User } from '#shared/types'
import { clone, db, simulateLatency } from '#shared/mocks'
import { MockApiError, apiBase, unauthorized, useMocks } from './client'

export async function login(payload: LoginPayload): Promise<User> {
  if (useMocks()) {
    await simulateLatency()
    const email = payload.email.trim().toLowerCase()
    const user = db.users.find(item => item.email.toLowerCase() === email)

    if (!user || !payload.password) {
      throw new MockApiError(401, 'These credentials do not match our records.')
    }

    return clone(user)
  }

  await $fetch('/login', {
    baseURL: apiBase(),
    method: 'POST',
    body: new URLSearchParams({
      email: payload.email,
      password: payload.password,
    }),
    credentials: 'include',
  })

  return await $fetch<User>('/user', {
    baseURL: apiBase(),
    credentials: 'include',
  })
}

export async function logout(): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    return 'Logged out'
  }

  await $fetch('/logout', {
    baseURL: apiBase(),
    method: 'POST',
    credentials: 'include',
  })

  return 'Logged out'
}

export async function getCurrentUser(): Promise<User> {
  if (useMocks()) {
    await simulateLatency()
    const user = db.users[0]
    if (!user) unauthorized()
    return clone(user)
  }

  return await $fetch<User>('/user', {
    baseURL: apiBase(),
    credentials: 'include',
  })
}
