interface AddItemBody {
  variant_id?: string;
  product_id?: string;
  quantity?: number;
}

/**
 * Add one product to the cart. A beat can only carry one license at a time, so
 * adding a different variant of a product already in the cart replaces its
 * line item instead of stacking a second copy.
 */
export default defineEventHandler(async (event) => {
  const body = (await readBody<AddItemBody>(event).catch(() => null)) ?? {};
  const variantId = String(body.variant_id ?? "").trim();
  const productId = String(body.product_id ?? "").trim();
  const quantity = Math.max(1, Math.floor(Number(body.quantity ?? 1)));

  if (!variantId) {
    throw createError({ statusCode: 400, statusMessage: "variant_id is required" });
  }

  const sdk = getMedusa(event);
  const cart = await ensureCart(event, { create: true });

  if (!cart) {
    throw createError({ statusCode: 500, statusMessage: "Could not create a cart" });
  }

  const items = cart.items ?? [];
  const sameVariant = items.find(item => item.variant_id === variantId);

  if (sameVariant) {
    return {
      cart: await serializeCart(event, cart),
      alreadyInCart: true,
    };
  }

  try {
    if (productId) {
      for (const item of items.filter(item => item.product_id === productId)) {
        await sdk.store.cart.deleteLineItem(cart.id, item.id);
      }
    }

    const { cart: updated } = await sdk.store.cart.createLineItem(cart.id, {
      variant_id: variantId,
      quantity,
    });

    return {
      cart: await serializeCart(event, updated as unknown as StoreCart),
      alreadyInCart: false,
    };
  }
  catch (error) {
    throwToHttpError(error);
  }
});
