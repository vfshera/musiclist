import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = idFrom(event);
  const index = db.categories.findIndex(category => category.id === id);

  if (index === -1) {
    throw createError({ statusCode: 404, statusMessage: "Category not found" });
  }

  db.categories.splice(index, 1);
  return "Category Deleted!";
});
