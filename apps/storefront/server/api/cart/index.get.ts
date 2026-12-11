export default defineEventHandler(async (event) => {
  const cart = await ensureCart(event);

  if (!cart) {
    return emptyCart();
  }

  return serializeCart(event, cart);
});
