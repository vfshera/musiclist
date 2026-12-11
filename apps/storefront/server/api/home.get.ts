import { db } from "#shared/mocks";

const homeCounts = {
  beats: 8,
  drumkits: 12,
  blogs: 4,
  gallery: 8,
};

export default defineEventHandler(async (event) => {
  const [beatProducts, kitProducts] = await Promise.all([
    listCatalogProducts(event, "Beat"),
    listCatalogProducts(event, "Drumkit"),
  ]);

  return {
    beats: beatProducts
      .map(beatFromProduct)
      .sort((a, b) => a.id - b.id)
      .slice(0, homeCounts.beats),
    drumkits: kitProducts
      .map(drumkitFromProduct)
      .sort((a, b) => a.id - b.id)
      .slice(0, homeCounts.drumkits),
    blogs: db.blogs.slice(0, homeCounts.blogs).map(toPublicBlog),
    gallery: db.gallery.slice(0, homeCounts.gallery),
  };
});
