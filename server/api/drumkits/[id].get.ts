import { db } from "#shared/mocks";

export default defineEventHandler((event) => {
  const id = idFrom(event);
  const drumkit = db.drumkits.find(item => item.id === id);

  if (!drumkit) {
    throw createError({ statusCode: 404, statusMessage: "Drumkit not found" });
  }

  return toPublicDrumkit(drumkit);
});
