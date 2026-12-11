export default defineEventHandler(async (event) => {
  const id = String(getRouterParam(event, "id") ?? "");
  const product = await findCatalogProduct(event, "Drumkit", id);

  if (!product) {
    throw createError({ statusCode: 404, statusMessage: "Drumkit not found" });
  }

  return drumkitFromProduct(product);
});
