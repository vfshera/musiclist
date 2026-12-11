import type { Drumkit } from "#shared/types";

export default defineEventHandler(async (event) => {
  const q = String(getQuery(event).q ?? "").trim().toLowerCase();
  const products = await listCatalogProducts(event, "Drumkit");
  const kits = products.map(drumkitFromProduct).sort((a, b) => a.id - b.id);
  const items = q
    ? kits.filter(kit =>
        [kit.title, kit.type, kit.about].some(value =>
          value.toLowerCase().includes(q),
        ),
      )
    : kits;

  return paginated<Drumkit>(items, event, PER_PAGE.drumkits, "/api/drumkits");
});
