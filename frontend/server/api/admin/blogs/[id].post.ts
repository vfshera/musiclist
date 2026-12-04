import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = idFrom(event);
  const index = db.blogs.findIndex(item => item.id === id);

  if (index === -1) {
    throw createError({ statusCode: 404, statusMessage: "Blog post not found" });
  }

  const form = await readForm(event);
  const current = db.blogs[index]!;
  const category = required(
    form.text("type", current.category),
    "Choose a blog category.",
  );

  db.blogs[index] = {
    ...current,
    title: required(form.text("title"), "Blog title is required."),
    content: required(form.text("content"), "Blog content is required."),
    image: uploadUrl(form.file("image"), current.image),
    reflink: form.text("reflink", current.reflink),
    category,
    type: category,
  };

  return "Blog Updated!";
});
