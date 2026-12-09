import type { Price } from "../types/price";
import { fixtureDate } from "../helpers";

export const prices: Price[] = [
  {
    id: 1,
    name: "Basic License",
    code: "BSC",
    amount: "29.99",
    created_at: fixtureDate(300),
    updated_at: fixtureDate(60),
  },
  {
    id: 2,
    name: "Premium License",
    code: "PRE",
    amount: "49.99",
    created_at: fixtureDate(300),
    updated_at: fixtureDate(60),
  },
  {
    id: 3,
    name: "Unlimited License",
    code: "UNL",
    amount: "79.99",
    created_at: fixtureDate(300),
    updated_at: fixtureDate(60),
  },
];
