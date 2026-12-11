export default defineEventHandler(async (event) => {
  const lineItemId = String(getRouterParam(event, "id") ?? "").trim();

  if (!lineItemId) {
    throw createError({ statusCode: 400, statusMessage: "Line item id is required" });
  }

  const cart = await ensureCart(event);

  if (!cart) {
    throw createError({ statusCode: 404, statusMessage: "Cart is empty" });
  }

  try {
    const sdk = getMedusa(event);
    await sdk.store.cart.deleteLineItem(cart.id, lineItemId);
    const updated = await retrieveCart(event, cart.id);

    return { cart: await serializeCart(event, updated) };
  }
  catch (error) {
    throwToHttpError(error);
  }
});
