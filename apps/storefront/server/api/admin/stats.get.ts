import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  return {
    beats: db.beats.length,
    kits: db.drumkits.length,
  };
});
