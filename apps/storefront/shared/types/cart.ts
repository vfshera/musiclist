import type { Beat, Drumkit } from "@musiclist/catalog";

/** Cart payload returned by the storefront BFF. */
export interface SerializedCart {
  id: string | null;
  email: string | null;
  currency: string;
  beats: Beat[];
  kits: Drumkit[];
  /** Number of purchased products, one license or kit per line item. */
  count: number;
  subtotal: number;
  total: number;
  isEmpty: boolean;
}

export interface CartMutationResponse {
  cart: SerializedCart;
  alreadyInCart?: boolean;
}
