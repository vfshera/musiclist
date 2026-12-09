import { db } from "#shared/mocks";

const homeCounts = {
  beats: 8,
  drumkits: 12,
  blogs: 4,
  gallery: 8,
};

export default defineEventHandler(() => ({
  beats: db.beats.slice(0, homeCounts.beats).map(toPublicBeat),
  drumkits: db.drumkits.slice(0, homeCounts.drumkits).map(toPublicDrumkit),
  blogs: db.blogs.slice(0, homeCounts.blogs).map(toPublicBlog),
  gallery: db.gallery.slice(0, homeCounts.gallery),
}));
