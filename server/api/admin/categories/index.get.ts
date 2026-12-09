import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  return db.categories;
});
