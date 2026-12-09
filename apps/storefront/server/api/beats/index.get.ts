import { db } from "#shared/mocks";

export default defineEventHandler((event) => {
  const q = String(getQuery(event).q ?? "").trim().toLowerCase();
  const items = q
    ? db.beats.filter(beat =>
        [beat.title, beat.tags, beat.bpmkey].some(value =>
          value.toLowerCase().includes(q),
        ),
      )
    : db.beats;

  return paginated(
    items.map(toPublicBeat),
    event,
    PER_PAGE.beats,
    "/api/beats",
  );
});
