import { db, nextId } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const form = await readForm(event);
  const file = form.file("image");
  const img = uploadUrl(file);

  if (!img || !file?.filename) {
    throw createError({
      statusCode: 422,
      statusMessage: "Choose an image first.",
    });
  }

  db.gallery.unshift({
    id: nextId(db.gallery),
    img_url: img,
    name: file.filename.toUpperCase(),
  });

  return "Image Added To Gallery!";
});
