export default defineNuxtRouteMiddleware(() => {
  const auth = useAuthStore()

  if (!auth.isLoggedIn) auth.hydrate()

  if (auth.isAdmin) {
    return navigateTo('/admin')
  }
})
