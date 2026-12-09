import type { DonatePayload } from "#shared/types";

export default defineEventHandler(async (event) => {
  const body = await readBody<DonatePayload>(event);
  const amount = Number(body?.amount);

  if (!Number.isFinite(amount) || amount < 2) {
    throw createError({
      statusCode: 422,
      statusMessage: "Minimum donation is $2.",
    });
  }

  const method = body.processor === "mpesa" ? "M-PESA" : "PayPal";
  return `Donation of ${amount} via ${method} received. Thank you!`;
});
