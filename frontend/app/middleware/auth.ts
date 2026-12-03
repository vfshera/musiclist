export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()

  if (!auth.isLoggedIn) auth.hydrate()

  if (!auth.isAdmin) {
    return navigateTo({
      path: '/login',
      query: { redirect: to.fullPath },
    })
  }
})
