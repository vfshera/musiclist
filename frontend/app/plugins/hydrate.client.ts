export default defineNuxtPlugin(() => {
  const auth = useAuthStore()
  const cart = useCartStore()

  auth.hydrate()
  cart.hydrate()
})
