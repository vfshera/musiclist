export type LicenseCode = "BSC" | "PRE" | "UNL";

/** A purchasable license variant in the Medusa catalog. */
export interface BeatLicense {
  variantId: string;
  /** Amount in the catalog currency, e.g. 29.99. */
  amount: number;
}

export interface Beat {
  id: number;
  title: string;
  /** Comma-separated in the API, e.g. "Trap, Dark, 140 BPM". */
  tags: string;
  bpmkey: string;
  cover: string;
  sample: string;
  isPaid: boolean;
  /** Capital P is part of the API contract. Always "BSC" from the server. */
  Purchase: LicenseCode;
  /** Medusa product handle. Legacy fixtures fall back to the numeric id. */
  handle?: string;
  /** Medusa product id. */
  productId?: string;
  /** Per-license Medusa variant ids and prices. */
  licenses?: Partial<Record<LicenseCode, BeatLicense>>;
  /** Medusa cart line item id when the beat is in the cart. */
  lineItemId?: string;
}

/** Admin edit form needs fields the public resource does not expose. */
export interface BeatAdmin extends Beat {
  basic: string;
  premium: string;
  unlimited: string;
}

export interface BeatFormPayload {
  title: string;
  /** Joined with commas before sending. */
  tags: string;
  bpmkey: string;
  isPaid: boolean;
  cover: File | null;
  sample: File | null;
  basic: string;
  premium: string;
  unlimited: string;
}
