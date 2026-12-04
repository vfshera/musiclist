export default defineNuxtPlugin((nuxtApp) => {
  const cart = useCartStore();

  nuxtApp.hook("app:mounted", () => {
    cart.hydrate();
  });
});
