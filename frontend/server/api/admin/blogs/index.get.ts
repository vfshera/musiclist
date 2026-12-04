import { db } from "#shared/mocks";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  return paginated(
    db.blogs,
    event,
    PER_PAGE.adminBlogs,
    "/api/admin/blogs",
  );
});
