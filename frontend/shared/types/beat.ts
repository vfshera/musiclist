export type LicenseCode = "BSC" | "PRE" | "UNL";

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
