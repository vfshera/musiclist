import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = idFrom(event);
  const index = db.beats.findIndex(item => item.id === id);

  if (index === -1) {
    throw createError({ statusCode: 404, statusMessage: "Beat not found" });
  }

  const form = await readForm(event);
  const current = db.beats[index]!;
  const title = required(form.text("title"), "Beat title is required.");
  const tags = required(form.text("tags"), "Add at least one beat tag.");
  const bpmkey = required(form.text("bpmkey"), "BPM and key are required.");

  db.beats[index] = {
    ...current,
    title,
    tags,
    bpmkey,
    cover: uploadUrl(form.file("cover"), current.cover),
    sample: uploadUrl(form.file("sample"), current.sample),
    isPaid: form.text("isPaid", String(current.isPaid)) !== "false",
    basic: required(form.text("basic", current.basic), "Basic link is required."),
    premium: required(
      form.text("premium", current.premium),
      "Premium link is required.",
    ),
    unlimited: required(
      form.text("unlimited", current.unlimited),
      "Unlimited link is required.",
    ),
  };

  return "Beat Updated!";
});
