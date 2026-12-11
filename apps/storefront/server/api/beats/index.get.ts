import type { Beat } from "#shared/types";

export default defineEventHandler(async (event) => {
  const q = String(getQuery(event).q ?? "").trim().toLowerCase();
  const products = await listCatalogProducts(event, "Beat");
  const beats = products.map(beatFromProduct).sort((a, b) => a.id - b.id);
  const items = q
    ? beats.filter(beat =>
        [beat.title, beat.tags, beat.bpmkey].some(value =>
          value.toLowerCase().includes(q),
        ),
      )
    : beats;

  return paginated<Beat>(items, event, PER_PAGE.beats, "/api/beats");
});
