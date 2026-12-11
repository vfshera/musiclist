import type { H3Event } from "h3";
import type { Beat, Drumkit, SerializedCart } from "#shared/types";
import {
  beatFromProduct,
  drumkitFromProduct,
  getMedusa,
  getRegionId,
  getSalesChannelId,
  licenseCodeFromValues,
  listProductsByIds,
} from "./medusa";

/** httpOnly cart cookie, kept for 30 days like a guest session. */
export const CART_COOKIE = "musiclist_cart";
const CART_MAX_AGE = 60 * 60 * 24 * 30;

export interface StoreCartLineItem {
  id: string;
  title?: string | null;
  product_id?: string | null;
  product_title?: string | null;
  product_handle?: string | null;
  product_type?: string | null;
  variant_id?: string | null;
  variant_title?: string | null;
  variant_sku?: string | null;
  thumbnail?: string | null;
  unit_price?: number | null;
  quantity?: number | null;
}

export interface StoreCart {
  id: string;
  email?: string | null;
  currency_code?: string | null;
  item_subtotal?: number | null;
  item_total?: number | null;
  total?: number | null;
  items?: StoreCartLineItem[] | null;
  payment_collection?: { id?: string | null } | null;
}

export function getCartId(event: H3Event): string | null {
  return getCookie(event, CART_COOKIE) || null;
}

export function setCartCookie(event: H3Event, cartId: string): void {
  setCookie(event, CART_COOKIE, cartId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CART_MAX_AGE,
  });
}

export function clearCartCookie(event: H3Event): void {
  deleteCookie(event, CART_COOKIE, { path: "/" });
}

/** Convert a Medusa SDK failure into a readable H3 error. */
export function throwToHttpError(error: unknown): never {
  if (
    typeof error === "object"
    && error !== null
    && "statusCode" in error
  ) {
    throw error;
  }

  const status
    = typeof error === "object" && error !== null && "status" in error
      ? Number((error as { status?: number }).status)
      : undefined;
  const message
    = error instanceof Error && error.message
      ? error.message
      : "The store could not update this cart. Try again.";

  throw createError({
    statusCode: status && status >= 400 && status < 500 ? status : 502,
    statusMessage: message,
  });
}

export function emptyCart(): SerializedCart {
  return {
    id: null,
    email: null,
    currency: "usd",
    beats: [],
    kits: [],
    count: 0,
    subtotal: 0,
    total: 0,
    isEmpty: true,
  };
}

function isNotFound(error: unknown): boolean {
  return (
    typeof error === "object"
    && error !== null
    && "status" in error
    && Number((error as { status?: number }).status) === 404
  );
}

/**
 * Load the cart from the httpOnly cookie. Creates a Medusa cart when `create`
 * is true and no usable cart exists. Invalid or deleted carts are discarded.
 */
export async function ensureCart(
  event: H3Event,
  { create = false }: { create?: boolean } = {},
): Promise<StoreCart | null> {
  const sdk = getMedusa(event);
  const cartId = getCartId(event);

  if (cartId) {
    try {
      const { cart } = await sdk.store.cart.retrieve(cartId);
      return cart as unknown as StoreCart;
    }
    catch (error) {
      if (!isNotFound(error)) {
        throw error;
      }

      clearCartCookie(event);
    }
  }

  if (!create) {
    return null;
  }

  const regionId = await getRegionId(event);
  const salesChannelId = getSalesChannelId(event);
  const body = salesChannelId
    ? { region_id: regionId, sales_channel_id: salesChannelId }
    : { region_id: regionId };

  const { cart } = await sdk.store.cart.create(body);
  setCartCookie(event, cart.id);

  return cart as unknown as StoreCart;
}

/** Re-read a cart after a mutation that does not return the cart itself. */
export async function retrieveCart(
  event: H3Event,
  cartId: string,
): Promise<StoreCart> {
  const sdk = getMedusa(event);
  const { cart } = await sdk.store.cart.retrieve(cartId);

  return cart as unknown as StoreCart;
}

/** Delete every line item in a cart, ignoring items that already vanished. */
export async function clearCartItems(
  event: H3Event,
  cart: StoreCart,
): Promise<void> {
  const sdk = getMedusa(event);

  for (const item of cart.items ?? []) {
    try {
      await sdk.store.cart.deleteLineItem(cart.id, item.id);
    }
    catch (error) {
      if (!isNotFound(error)) {
        throw error;
      }
    }
  }
}

function fallbackBeat(item: StoreCartLineItem): Beat {
  return {
    id: 0,
    title: item.product_title || item.title || "Beat",
    tags: "",
    bpmkey: "",
    cover: item.thumbnail || "",
    sample: "",
    isPaid: true,
    Purchase: licenseCodeFromValues(item.variant_title, item.variant_sku) ?? "BSC",
    handle: item.product_handle ?? undefined,
    productId: item.product_id ?? undefined,
    lineItemId: item.id,
  };
}

function fallbackKit(item: StoreCartLineItem): Drumkit {
  const price = Number(item.unit_price ?? 0);

  return {
    id: 0,
    title: item.product_title || item.title || "Drumkit",
    type: "Digital",
    about: "",
    image: item.thumbnail || "",
    sample: "",
    price,
    dprice: price > 0 ? `$${price.toFixed(2)}` : "FREE",
    isFree: price <= 0,
    handle: item.product_handle ?? undefined,
    productId: item.product_id ?? undefined,
    variantId: item.variant_id ?? undefined,
    lineItemId: item.id,
  };
}

/**
 * Turn a Medusa cart into the storefront shape. Product metadata is fetched in
 * one batch because the Store cart response does not expose it.
 */
export async function serializeCart(
  event: H3Event,
  cart: StoreCart,
): Promise<SerializedCart> {
  const items = cart.items ?? [];
  const productIds = Array.from(
    new Set(
      items
        .map(item => item.product_id)
        .filter((id): id is string => Boolean(id)),
    ),
  );
  const products = await listProductsByIds(event, productIds);
  const productMap = new Map(products.map(product => [product.id, product]));

  const beats: Beat[] = [];
  const kits: Drumkit[] = [];

  for (const item of items) {
    const product = item.product_id
      ? productMap.get(item.product_id)
      : undefined;
    const type = product?.type?.value ?? item.product_type;

    if (type === "Beat") {
      const beat = product ? beatFromProduct(product) : fallbackBeat(item);
      const code
        = licenseCodeFromValues(item.variant_title, item.variant_sku)
          ?? beat.Purchase;

      beats.push({
        ...beat,
        title: item.product_title || beat.title,
        cover: item.thumbnail || beat.cover,
        Purchase: code,
        lineItemId: item.id,
      });
      continue;
    }

    if (type === "Drumkit") {
      const kit = product ? drumkitFromProduct(product) : fallbackKit(item);
      const price = Number(item.unit_price ?? kit.price ?? 0);

      kits.push({
        ...kit,
        title: item.product_title || kit.title,
        image: item.thumbnail || kit.image,
        price,
        dprice: price > 0 ? `$${price.toFixed(2)}` : "FREE",
        isFree: price <= 0,
        variantId: item.variant_id ?? kit.variantId,
        lineItemId: item.id,
      });
    }
  }

  const count = items.reduce(
    (total, item) => total + Math.max(1, Number(item.quantity ?? 1)),
    0,
  );
  const subtotal = Number(cart.item_subtotal ?? cart.item_total ?? 0);
  const total = Number(cart.total ?? subtotal);

  return {
    id: cart.id,
    email: cart.email ?? null,
    currency: cart.currency_code ?? "usd",
    beats,
    kits,
    count,
    subtotal,
    total,
    isEmpty: count === 0,
  };
}
