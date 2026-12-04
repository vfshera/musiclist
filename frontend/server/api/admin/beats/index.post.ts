import { db, nextId } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);

  const form = await readForm(event);
  const title = required(form.text("title"), "Beat title is required.");
  const tags = required(form.text("tags"), "Add at least one beat tag.");
  const bpmkey = required(form.text("bpmkey"), "BPM and key are required.");
  const basic = required(form.text("basic"), "Basic license link is required.");
  const premium = required(
    form.text("premium"),
    "Premium license link is required.",
  );
  const unlimited = required(
    form.text("unlimited"),
    "Unlimited license link is required.",
  );
  const cover = uploadUrl(form.file("cover"));
  const sample = uploadUrl(form.file("sample"));

  if (!cover) {
    throw createError({
      statusCode: 422,
      statusMessage: "Choose a beat cover.",
    });
  }

  if (!sample) {
    throw createError({
      statusCode: 422,
      statusMessage: "Choose a beat sample.",
    });
  }

  db.beats.unshift({
    id: nextId(db.beats),
    title,
    tags,
    bpmkey,
    cover,
    sample,
    isPaid: form.text("isPaid", "true") !== "false",
    Purchase: "BSC",
    basic,
    premium,
    unlimited,
  });

  return "Beat Created";
});
