import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = idFrom(event);
  const index = db.drumkits.findIndex(item => item.id === id);

  if (index === -1) {
    throw createError({ statusCode: 404, statusMessage: "Drumkit not found" });
  }

  const form = await readForm(event);
  const current = db.drumkits[index]!;
  const price = Math.max(0, Number(form.text("price", "0")) || 0);

  db.drumkits[index] = {
    ...current,
    title: required(form.text("title"), "Drumkit title is required."),
    type: required(form.text("type"), "Drumkit type is required."),
    about: required(form.text("about"), "Drumkit description is required."),
    image: uploadUrl(form.file("image"), current.image),
    sample: uploadUrl(form.file("sample"), current.sample),
    price,
    dprice: price > 0 ? `$${price}` : "FREE",
    isFree: price <= 0,
    drumlink: required(form.text("drumlink"), "Drumkit link is required."),
  };

  return "Drumkit Updated!";
});
