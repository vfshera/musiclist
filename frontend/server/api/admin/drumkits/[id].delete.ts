import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = idFrom(event);
  const index = db.drumkits.findIndex(item => item.id === id);

  if (index === -1) {
    throw createError({ statusCode: 404, statusMessage: "Drumkit not found" });
  }

  db.drumkits.splice(index, 1);
  return "Drumkit Deleted";
});
