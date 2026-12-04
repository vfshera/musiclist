import { db } from "#shared/mocks";

export default defineEventHandler(event =>
  paginated(db.gallery, event, PER_PAGE.gallery, "/api/gallery"),
);
