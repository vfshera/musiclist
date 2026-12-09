import { db } from "#shared/mocks";

export default defineEventHandler((event) => {
  const id = idFrom(event);
  const drumkit = db.drumkits.find(item => item.id === id);

  if (!drumkit) {
    throw createError({ statusCode: 404, statusMessage: "Drumkit not found" });
  }

  setResponseHeaders(event, {
    "Content-Type": "application/zip",
    "Content-Disposition": `attachment; filename="drumkit-${drumkit.id}.zip"`,
  });

  return Buffer.from(
    `Mock drumkit archive for "${drumkit.title}". Replace with the real ZIP.`,
  );
});
