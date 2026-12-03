import { defineStore } from 'pinia'
import type { LoginPayload, User } from '#shared/types'
import { login as apiLogin, logout as apiLogout } from '~/api/auth'

const STORAGE_KEY = 'isLoggedIn'
const USER_KEY = 'LoggedInAs'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isLoggedIn = ref(false)

  const isAdmin = computed(() => user.value?.access === '0')

  function hydrate() {
    if (!import.meta.client) return

    const stored = localStorage.getItem(USER_KEY)
    if (!localStorage.getItem(STORAGE_KEY) || !stored) return

    try {
      user.value = JSON.parse(stored) as User
      isLoggedIn.value = true
    }
    catch {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(USER_KEY)
    }
  }

  async function login(payload: LoginPayload) {
    const loggedIn = await apiLogin(payload)

    user.value = loggedIn
    isLoggedIn.value = true

    if (import.meta.client) {
      localStorage.setItem(STORAGE_KEY, 'true')
      localStorage.setItem(USER_KEY, JSON.stringify(loggedIn))
    }

    return loggedIn
  }

  async function logout() {
    try {
      await apiLogout()
    }
    finally {
      user.value = null
      isLoggedIn.value = false

      if (import.meta.client) {
        localStorage.removeItem(STORAGE_KEY)
        localStorage.removeItem(USER_KEY)
      }
    }
  }

  return {
    user,
    isLoggedIn,
    isAdmin,
    hydrate,
    login,
    logout,
  }
})
