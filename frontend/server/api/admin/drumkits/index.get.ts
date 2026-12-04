import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  return paginated(
    db.drumkits,
    event,
    PER_PAGE.adminDrumkits,
    "/api/admin/drumkits",
  );
});
