import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = idFrom(event);
  const body = await readBody<{ amount?: string }>(event);
  const amount = required(
    String(body?.amount ?? ""),
    "License amount is required.",
  );

  if (!Number.isFinite(Number(amount)) || Number(amount) < 0) {
    throw createError({
      statusCode: 422,
      statusMessage: "Enter a valid license amount.",
    });
  }

  const index = db.prices.findIndex(price => price.id === id);

  if (index === -1) {
    throw createError({ statusCode: 404, statusMessage: "Price not found" });
  }

  db.prices[index] = {
    ...db.prices[index]!,
    amount,
    updated_at: new Date().toISOString(),
  };

  return "License Updated!";
});
