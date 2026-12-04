export interface Stats {
  beats: number;
  kits: number;
}

export interface Song {
  title: string;
  cover: string;
  sample: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface NewsletterPayload {
  email: string;
}

export type DonationProcessor = "paypal" | "mpesa";

export interface DonatePayload {
  amount: number;
  processor: DonationProcessor;
  email: string;
  phone: string;
}
