import { db } from "#shared/mocks";

export default defineEventHandler((event) => {
  const id = idFrom(event);
  const beat = db.beats.find(item => item.id === id);

  if (!beat) {
    throw createError({ statusCode: 404, statusMessage: "Beat not found" });
  }

  setResponseHeaders(event, {
    "Content-Type": "application/zip",
    "Content-Disposition": `attachment; filename="beat-${beat.id}.zip"`,
  });

  return Buffer.from(
    `Mock beat archive for "${beat.title}". Replace with the real ZIP.`,
  );
});
