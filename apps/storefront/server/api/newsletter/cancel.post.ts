import type { NewsletterPayload } from "#shared/types";

export default defineEventHandler(async (event) => {
  const body = await readBody<NewsletterPayload>(event);
  const email = String(body?.email ?? "").trim();

  if (!email) {
    throw createError({ statusCode: 422, statusMessage: "Enter an email." });
  }

  return `${email} Has Been Removed From The Newsletter`;
});
