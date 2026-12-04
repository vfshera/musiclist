import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = idFrom(event);
  const index = db.beats.findIndex(item => item.id === id);

  if (index === -1) {
    throw createError({ statusCode: 404, statusMessage: "Beat not found" });
  }

  db.beats.splice(index, 1);
  return "Beat Deleted";
});
