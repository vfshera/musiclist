import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = idFrom(event);
  const beat = db.beats.find(item => item.id === id);

  if (!beat) {
    throw createError({ statusCode: 404, statusMessage: "Beat not found" });
  }

  return beat;
});
