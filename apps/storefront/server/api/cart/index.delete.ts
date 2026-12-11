export default defineEventHandler(async (event) => {
  const cart = await ensureCart(event);

  if (cart) {
    await clearCartItems(event, cart);
  }

  clearCartCookie(event);

  return emptyCart();
});
