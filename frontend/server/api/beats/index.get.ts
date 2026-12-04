import { db } from "#shared/mocks";

export default defineEventHandler(event =>
  paginated(db.beats.map(toPublicBeat), event, PER_PAGE.beats, "/api/beats"),
);
