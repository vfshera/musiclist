import { db } from "#shared/mocks";

export default defineEventHandler(event =>
  paginated(db.blogs.map(toPublicBlog), event, PER_PAGE.blogs, "/api/blogs"),
);
