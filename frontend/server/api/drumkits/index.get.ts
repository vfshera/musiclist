import { db } from "#shared/mocks";

export default defineEventHandler(event =>
  paginated(
    db.drumkits.map(toPublicDrumkit),
    event,
    PER_PAGE.drumkits,
    "/api/drumkits",
  ),
);
