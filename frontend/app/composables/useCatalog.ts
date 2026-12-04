import { reactive } from "vue";
import type { LicenseCode, Price } from "#shared/types";

interface CatalogResponse {
  prices: Price[];
  basicPrice: Price | null;
}

/**
 * Shared catalog fetch. `useFetch` de-duplicates requests by key and the
 * payload is transferred from the server during SSR.
 */
export function useCatalog() {
  const { data, refresh } = useFetch<CatalogResponse>("/api/catalog", {
    key: "catalog",
  });

  const prices = computed(() => data.value?.prices ?? []);
  const basicPrice = computed(() => data.value?.basicPrice ?? null);

  function priceFor(code: LicenseCode): Price | null {
    return prices.value.find(price => price.code === code) ?? null;
  }

  async function savePrice(id: number, amount: string): Promise<string> {
    const message = await updatePrice(id, amount);
    await refresh();
    return message;
  }

  return reactive({
    prices,
    basicPrice,
    priceFor,
    savePrice,
  });
}
