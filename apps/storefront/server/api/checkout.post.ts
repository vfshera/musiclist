import type { StorefrontOrder } from "#shared/types";

interface CheckoutBody {
  email?: string;
}

interface CompleteDigitalResponse {
  type: "order" | "cart";
  order?: StorefrontOrder;
  error?: { message?: string };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Guest checkout: attach the email, add digital delivery, authorize the
 * system payment provider for paid carts, then complete the cart through the
 * digital-product workflow. The cart cookie is cleared once the order exists.
 */
export default defineEventHandler(async (event) => {
  const body = (await readBody<CheckoutBody>(event).catch(() => null)) ?? {};
  const email = String(body.email ?? "").trim().toLowerCase();

  if (!EMAIL_PATTERN.test(email)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Enter a valid email address.",
    });
  }

  const cart = await ensureCart(event);

  if (!cart || !(cart.items?.length)) {
    throw createError({ statusCode: 400, statusMessage: "Your crate is empty." });
  }

  const sdk = getMedusa(event);

  try {
    const { cart: withEmail } = await sdk.store.cart.update(cart.id, { email });
    const { shipping_options: shippingOptions }
      = await sdk.store.fulfillment.listCartOptions({ cart_id: cart.id });
    const option
      = shippingOptions.find(item => item.provider_id === "digital_digital")
        ?? shippingOptions[0];

    if (!option) {
      throw createError({
        statusCode: 400,
        statusMessage: "Digital delivery is not available for this cart.",
      });
    }

    const alreadySelected = (withEmail.shipping_methods ?? []).some(
      method => method.shipping_option_id === option.id,
    );
    let current = withEmail;

    if (!alreadySelected) {
      const { cart: withShipping } = await sdk.store.cart.addShippingMethod(
        cart.id,
        { option_id: option.id },
      );
      current = withShipping;
    }

    if (Number(current.total) > 0) {
      await sdk.store.payment.initiatePaymentSession(current, {
        provider_id: "pp_system_default",
      });
    }

    const result = await sdk.client.fetch<CompleteDigitalResponse>(
      `/store/carts/${cart.id}/complete-digital`,
      { method: "POST", body: {} },
    );

    if (result.type !== "order" || !result.order) {
      throw createError({
        statusCode: 400,
        statusMessage:
          result.error?.message
          ?? "The cart could not be completed. Review it and try again.",
      });
    }

    clearCartCookie(event);

    return { type: "order", order: result.order };
  }
  catch (error) {
    throwToHttpError(error);
  }
});
