export default defineEventHandler(async (event) => {
  const id = String(getRouterParam(event, "id") ?? "");
  const product = await findCatalogProduct(event, "Beat", id);

  if (!product) {
    throw createError({ statusCode: 404, statusMessage: "Beat not found" });
  }

  return beatFromProduct(product);
});
