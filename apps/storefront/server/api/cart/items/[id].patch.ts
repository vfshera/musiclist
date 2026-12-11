export default defineEventHandler(async (event) => {
  const lineItemId = String(getRouterParam(event, "id") ?? "").trim();

  if (!lineItemId) {
    throw createError({ statusCode: 400, statusMessage: "Line item id is required" });
  }

  const body = (await readBody<{ quantity?: number }>(event).catch(() => null)) ?? {};
  const quantity = Math.max(1, Math.floor(Number(body.quantity ?? 1)));
  const cart = await ensureCart(event);

  if (!cart) {
    throw createError({ statusCode: 404, statusMessage: "Cart is empty" });
  }

  try {
    const sdk = getMedusa(event);
    const { cart: updated } = await sdk.store.cart.updateLineItem(
      cart.id,
      lineItemId,
      { quantity },
    );

    return { cart: await serializeCart(event, updated as unknown as StoreCart) };
  }
  catch (error) {
    throwToHttpError(error);
  }
});
