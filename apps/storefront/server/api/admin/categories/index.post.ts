import { db, nextId } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const body = await readBody<{ name?: string }>(event);
  const name = required(
    String(body?.name ?? "").toUpperCase(),
    "Category name is required.",
  );

  db.categories.unshift({ id: nextId(db.categories), name });
  return "Category Created!";
});
