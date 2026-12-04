import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  return paginated(db.beats, event, PER_PAGE.beats, "/api/admin/beats");
});
