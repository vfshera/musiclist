import { defineStore } from "pinia";
import type {
  Beat,
  CartMutationResponse,
  Drumkit,
  LicenseCode,
  SerializedCart,
  StorefrontOrder,
} from "#shared/types";

/**
 * Medusa-backed guest cart. State always mirrors the server cart; the browser
 * only holds the httpOnly cart id cookie.
 */
export const useCartStore = defineStore("cart", () => {
  const beats = ref<Beat[]>([]);
  const kits = ref<Drumkit[]>([]);
  const cartId = ref<string | null>(null);
  const email = ref<string | null>(null);
  const currency = ref("usd");
  const subtotal = ref(0);
  const total = ref(0);
  const ready = ref(false);
  const pending = ref(false);
  const lastError = ref<string | null>(null);

  const count = computed(() => beats.value.length + kits.value.length);
  const kitTotal = computed(() =>
    kits.value.reduce((sum, kit) => sum + Number(kit.price ?? 0), 0),
  );
  const isEmpty = computed(() => count.value === 0);

  function apply(payload: SerializedCart) {
    cartId.value = payload.id;
    email.value = payload.email;
    currency.value = payload.currency;
    beats.value = payload.beats;
    kits.value = payload.kits;
    subtotal.value = payload.subtotal;
    total.value = payload.total;
    ready.value = true;
    lastError.value = null;
  }

  function reset() {
    cartId.value = null;
    email.value = null;
    beats.value = [];
    kits.value = [];
    subtotal.value = 0;
    total.value = 0;
    ready.value = true;
    lastError.value = null;
  }

  async function request<T>(
    url: string,
    options?: {
      method?: "GET" | "POST" | "PATCH" | "DELETE";
      body?: Record<string, unknown>;
    },
  ): Promise<T> {
    pending.value = true;
    lastError.value = null;

    try {
      return await $fetch<T>(url, options);
    }
    catch (error) {
      lastError.value = apiErrorMessage(
        error,
        "The crate could not be updated. Try again.",
      );
      throw error;
    }
    finally {
      pending.value = false;
    }
  }

  let hydration: Promise<void> | null = null;

  /** Load the cart once. Repeated calls share the in-flight request. */
  async function hydrate(force = false): Promise<void> {
    if (ready.value && !force) return;
    if (hydration) return hydration;

    hydration = (async () => {
      try {
        apply(await request<SerializedCart>("/api/cart"));
      }
      catch {
        // Keep the empty state usable; the navbar and page can still render.
        ready.value = true;
      }
    })();

    try {
      await hydration;
    }
    finally {
      hydration = null;
    }
  }

  async function addBeat(
    beat: Beat,
    code: LicenseCode = "BSC",
  ): Promise<boolean> {
    await hydrate();

    const variantId
      = beat.licenses?.[code]?.variantId ?? beat.licenses?.BSC?.variantId;

    if (!variantId) {
      throw new Error("This beat has no purchasable license.");
    }

    const result = await request<CartMutationResponse>("/api/cart/items", {
      method: "POST",
      body: { variant_id: variantId, product_id: beat.productId },
    });
    apply(result.cart);

    return !result.alreadyInCart;
  }

  async function addKit(kit: Drumkit): Promise<boolean> {
    await hydrate();

    if (!kit.variantId) {
      throw new Error("This drumkit is not available yet.");
    }

    const result = await request<CartMutationResponse>("/api/cart/items", {
      method: "POST",
      body: { variant_id: kit.variantId, product_id: kit.productId },
    });
    apply(result.cart);

    return !result.alreadyInCart;
  }

  async function setLicense(id: number, code: LicenseCode): Promise<void> {
    await hydrate();

    const beat = beats.value.find(item => item.id === id);
    const variantId = beat?.licenses?.[code]?.variantId;

    if (!beat?.productId || !variantId) {
      throw new Error("That license is not available.");
    }

    const result = await request<{ cart: SerializedCart }>("/api/cart/license", {
      method: "POST",
      body: { product_id: beat.productId, variant_id: variantId },
    });
    apply(result.cart);
  }

  async function removeBeat(id: number): Promise<void> {
    await hydrate();

    const beat = beats.value.find(item => item.id === id);

    if (!beat?.lineItemId) return;

    const result = await request<{ cart: SerializedCart }>(
      `/api/cart/items/${encodeURIComponent(beat.lineItemId)}`,
      { method: "DELETE" },
    );
    apply(result.cart);
  }

  async function removeKit(id: number): Promise<void> {
    await hydrate();

    const kit = kits.value.find(item => item.id === id);

    if (!kit?.lineItemId) return;

    const result = await request<{ cart: SerializedCart }>(
      `/api/cart/items/${encodeURIComponent(kit.lineItemId)}`,
      { method: "DELETE" },
    );
    apply(result.cart);
  }

  async function clear(): Promise<void> {
    apply(await request<SerializedCart>("/api/cart", { method: "DELETE" }));
  }

  /** Submit guest checkout and return the created order. */
  async function checkout(orderEmail: string): Promise<StorefrontOrder> {
    await hydrate();

    const result = await request<{ type: "order"; order: StorefrontOrder }>(
      "/api/checkout",
      { method: "POST", body: { email: orderEmail } },
    );

    reset();

    return result.order;
  }

  return {
    beats,
    kits,
    cartId,
    email,
    currency,
    subtotal,
    total,
    count,
    kitTotal,
    isEmpty,
    ready,
    pending,
    lastError,
    hydrate,
    addBeat,
    addKit,
    setLicense,
    removeBeat,
    removeKit,
    clear,
    checkout,
  };
});
