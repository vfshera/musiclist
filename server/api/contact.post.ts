import type { ContactPayload } from "#shared/types";

export default defineEventHandler(async (event) => {
  const body = await readBody<ContactPayload>(event);
  const name = String(body?.name ?? "").trim();

  if (!name || !body?.email || !body?.message) {
    throw createError({
      statusCode: 422,
      statusMessage: "Fill in your name, email and message.",
    });
  }

  return `${name} Your Message Was Sent!`;
});
