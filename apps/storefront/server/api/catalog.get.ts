import type { LicenseCode, Price } from "#shared/types";

/**
 * The license prices shown around the storefront are representative "from"
 * prices derived from the Medusa catalog. Each beat still carries its own
 * variant prices; these values are only the fallback for old carts and for
 * copy that needs a single starting price.
 */
const REPRESENTATIVE_LICENSES: Array<{ code: LicenseCode; name: string }> = [
  { code: "BSC", name: "Basic" },
  { code: "PRE", name: "Premium" },
  { code: "UNL", name: "Unlimited" },
];

export default defineEventHandler(async (event) => {
  const products = await listCatalogProducts(event, "Beat");
  const beats = products.map(beatFromProduct).sort((a, b) => a.id - b.id);

  const prices: Price[] = [];

  REPRESENTATIVE_LICENSES.forEach((license, index) => {
    const amounts = beats
      .map(beat => beat.licenses?.[license.code]?.amount)
      .filter((amount): amount is number => typeof amount === "number" && amount > 0);

    if (!amounts.length) return;

    prices.push({
      id: index + 1,
      name: license.name,
      code: license.code,
      amount: Math.min(...amounts).toFixed(2),
    });
  });

  return {
    prices,
    basicPrice: prices.find(price => price.code === "BSC") ?? null,
  };
});
