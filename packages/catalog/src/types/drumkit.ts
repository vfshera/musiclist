export interface Drumkit {
  id: number;
  title: string;
  type: string;
  about: string;
  image: string;
  sample: string;
  /** Numeric price; 0 means free. */
  price: number;
  /** Display string: "$12.00" or "FREE". */
  dprice: string;
  isFree: boolean;
  /** Medusa product handle. Legacy fixtures fall back to the numeric id. */
  handle?: string;
  /** Medusa product id. */
  productId?: string;
  /** Medusa variant id for the single download variant. */
  variantId?: string;
  /** Medusa cart line item id when the kit is in the cart. */
  lineItemId?: string;
}

export interface DrumkitAdmin extends Drumkit {
  drumlink: string;
}

export interface DrumkitFormPayload {
  title: string;
  type: string;
  about: string;
  price: number;
  drumlink: string;
  image: File | null;
  sample: File | null;
}
