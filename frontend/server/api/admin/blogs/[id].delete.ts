import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = idFrom(event);
  const index = db.blogs.findIndex(item => item.id === id);

  if (index === -1) {
    throw createError({ statusCode: 404, statusMessage: "Blog post not found" });
  }

  db.blogs.splice(index, 1);
  return "Blog Deleted";
});
