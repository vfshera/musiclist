import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = idFrom(event);
  const blog = db.blogs.find(item => item.id === id);

  if (!blog) {
    throw createError({ statusCode: 404, statusMessage: "Blog post not found" });
  }

  return blog;
});
