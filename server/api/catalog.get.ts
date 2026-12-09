import { db } from "#shared/mocks";

export default defineEventHandler(() => ({
  prices: db.prices,
  basicPrice: db.prices.find(price => price.code === "BSC") ?? null,
}));
