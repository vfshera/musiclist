import type { StorefrontOrder } from "#shared/types";

/** Fields the confirmation page needs from the Store order. */
const ORDER_FIELDS = [
  "id",
  "display_id",
  "status",
  "email",
  "currency_code",
  "created_at",
  "subtotal",
  "shipping_total",
  "tax_total",
  "total",
  "items.id",
  "items.title",
  "items.product_title",
  "items.product_handle",
  "items.product_type",
  "items.variant_title",
  "items.thumbnail",
  "items.quantity",
  "items.unit_price",
  "items.total",
].join(",");

/**
 * The order id is the guest credential for the confirmation page, so this
 * lookup stays public. Downloads require the order id plus checkout email.
 */
export default defineEventHandler(async (event) => {
  const id = String(getRouterParam(event, "id") ?? "").trim();

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "Order id is required" });
  }

  try {
    const sdk = getMedusa(event);
    const { order } = await sdk.store.order.retrieve(id, {
      fields: ORDER_FIELDS,
    });

    return order as unknown as StorefrontOrder;
  }
  catch (error) {
    if (
      typeof error === "object"
      && error !== null
      && "status" in error
      && Number((error as { status?: number }).status) === 404
    ) {
      throw createError({ statusCode: 404, statusMessage: "Order not found" });
    }

    throwToHttpError(error);
  }
});
