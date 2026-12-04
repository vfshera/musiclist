import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  return paginated(db.gallery, event, PER_PAGE.gallery, "/api/admin/gallery");
});
