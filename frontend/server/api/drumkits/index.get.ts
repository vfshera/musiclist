import { db } from "#shared/mocks";

export default defineEventHandler((event) => {
  const q = String(getQuery(event).q ?? "").trim().toLowerCase();
  const items = q
    ? db.drumkits.filter(kit =>
        [kit.title, kit.type, kit.about].some(value =>
          value.toLowerCase().includes(q),
        ),
      )
    : db.drumkits;

  return paginated(
    items.map(toPublicDrumkit),
    event,
    PER_PAGE.drumkits,
    "/api/drumkits",
  );
});
