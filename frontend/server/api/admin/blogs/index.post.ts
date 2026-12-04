import { db, nextId } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);

  const form = await readForm(event);
  const title = required(form.text("title"), "Blog title is required.");
  const category = required(form.text("type"), "Choose a blog category.");
  const content = required(form.text("content"), "Blog content is required.");
  const image = uploadUrl(form.file("image"));

  if (!image) {
    throw createError({
      statusCode: 422,
      statusMessage: "Choose a blog image.",
    });
  }

  db.blogs.unshift({
    id: nextId(db.blogs),
    title,
    content,
    image,
    reflink: form.text("reflink"),
    created_at: new Date().toISOString(),
    category,
    type: category,
  });

  return "Blog Created";
});
