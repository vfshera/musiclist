import { db, nextId } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);

  const form = await readForm(event);
  const title = required(form.text("title"), "Drumkit title is required.");
  const type = required(form.text("type"), "Drumkit type is required.");
  const about = required(form.text("about"), "Drumkit description is required.");
  const drumlink = required(form.text("drumlink"), "Drumkit link is required.");
  const image = uploadUrl(form.file("image"));
  const sample = uploadUrl(form.file("sample"));
  const price = Math.max(0, Number(form.text("price", "0")) || 0);

  if (!image) {
    throw createError({
      statusCode: 422,
      statusMessage: "Choose a drumkit cover.",
    });
  }

  if (!sample) {
    throw createError({
      statusCode: 422,
      statusMessage: "Choose a drumkit sample.",
    });
  }

  db.drumkits.unshift({
    id: nextId(db.drumkits),
    title,
    type,
    about,
    image,
    sample,
    price,
    dprice: price > 0 ? `$${price}` : "FREE",
    isFree: price <= 0,
    drumlink,
  });

  return "Drumkit Created";
});
