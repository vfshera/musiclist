interface LicenseBody {
  product_id?: string;
  variant_id?: string;
}

/** Switch the license on a beat already in the cart. */
export default defineEventHandler(async (event) => {
  const body = (await readBody<LicenseBody>(event).catch(() => null)) ?? {};
  const productId = String(body.product_id ?? "").trim();
  const variantId = String(body.variant_id ?? "").trim();

  if (!productId || !variantId) {
    throw createError({
      statusCode: 400,
      statusMessage: "product_id and variant_id are required",
    });
  }

  const sdk = getMedusa(event);
  const cart = await ensureCart(event);

  if (!cart) {
    throw createError({ statusCode: 404, statusMessage: "Cart is empty" });
  }

  const items = cart.items ?? [];
  const sameProduct = items.filter(item => item.product_id === productId);

  if (sameProduct.some(item => item.variant_id === variantId)) {
    return { cart: await serializeCart(event, cart) };
  }

  try {
    for (const item of sameProduct) {
      await sdk.store.cart.deleteLineItem(cart.id, item.id);
    }

    const { cart: updated } = await sdk.store.cart.createLineItem(cart.id, {
      variant_id: variantId,
      quantity: 1,
    });

    return { cart: await serializeCart(event, updated as unknown as StoreCart) };
  }
  catch (error) {
    throwToHttpError(error);
  }
});
