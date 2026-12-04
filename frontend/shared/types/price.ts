import type { LicenseCode } from "./beat";

export interface Price {
  id: number;
  name: string;
  code: LicenseCode;
  /** String in the database and API, e.g. "29.99". */
  amount: string;
  created_at?: string;
  updated_at?: string;
}

export interface PriceFormPayload {
  amount: string;
}
