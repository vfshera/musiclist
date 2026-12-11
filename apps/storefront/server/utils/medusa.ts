import Medusa from "@medusajs/js-sdk";
import type { H3Event } from "h3";
import type {
  Beat,
  BeatLicense,
  Drumkit,
  LicenseCode,
} from "#shared/types";

export interface MedusaCalculatedPrice {
  calculated_amount?: number | null;
  original_amount?: number | null;
  currency_code?: string | null;
}

export interface MedusaVariant {
  id: string;
  title?: string | null;
  sku?: string | null;
  calculated_price?: MedusaCalculatedPrice | null;
}

export interface MedusaProduct {
  id: string;
  title: string;
  handle: string;
  description?: string | null;
  thumbnail?: string | null;
  metadata?: Record<string, unknown> | null;
  type?: { id?: string | null; value?: string | null } | null;
  variants?: MedusaVariant[] | null;
}

export type CatalogProductType = "Beat" | "Drumkit";

type MedusaConfig = {
  medusaUrl?: string;
  medusaPublishableKey?: string;
  medusaRegionId?: string;
  medusaSalesChannelId?: string;
};

/** Fields the storefront BFF needs from the Store API. */
const PRODUCT_FIELDS = [
  "id",
  "title",
  "handle",
  "description",
  "thumbnail",
  "metadata",
  "*type",
  "variants.id",
  "variants.title",
  "variants.sku",
  "variants.calculated_price",
].join(",");

const LICENSE_BY_TITLE: Record<string, LicenseCode> = {
  basic: "BSC",
  premium: "PRE",
  unlimited: "UNL",
};

let cachedRegionId: string | null = null;

function configFor(event: H3Event): Required<
  Pick<MedusaConfig, "medusaUrl" | "medusaPublishableKey">
> & MedusaConfig {
  const runtimeConfig = useRuntimeConfig(event) as MedusaConfig;
  const medusaUrl
    = runtimeConfig.medusaUrl || process.env.NUXT_MEDUSA_URL || "";
  const medusaPublishableKey
    = runtimeConfig.medusaPublishableKey
      || process.env.NUXT_MEDUSA_PUBLISHABLE_KEY
      || "";

  if (!medusaUrl || !medusaPublishableKey) {
    throw createError({
      statusCode: 500,
      statusMessage:
        "Medusa is not configured. Set NUXT_MEDUSA_URL and NUXT_MEDUSA_PUBLISHABLE_KEY.",
    });
  }

  return {
    ...runtimeConfig,
    medusaUrl: medusaUrl.replace(/\/+$/, ""),
    medusaPublishableKey,
  };
}

export function getMedusa(event: H3Event): Medusa {
  const config = configFor(event);

  return new Medusa({
    baseUrl: config.medusaUrl,
    publishableKey: config.medusaPublishableKey,
  });
}

export async function getRegionId(event: H3Event): Promise<string> {
  const config = configFor(event);

  if (config.medusaRegionId) {
    return config.medusaRegionId;
  }

  if (cachedRegionId) {
    return cachedRegionId;
  }

  const sdk = getMedusa(event);
  const { regions } = await sdk.store.region.list({ limit: 1 });
  const region = regions[0];

  if (!region) {
    throw createError({
      statusCode: 500,
      statusMessage: "No Medusa region is configured.",
    });
  }

  cachedRegionId = region.id;
  return cachedRegionId;
}

/**
 * Sales channel used for new carts. Optional when the publishable key is linked
 * to exactly one channel, required when it is linked to several.
 */
export function getSalesChannelId(event: H3Event): string | undefined {
  const runtimeConfig = useRuntimeConfig(event) as MedusaConfig;
  const value
    = runtimeConfig.medusaSalesChannelId
      || process.env.NUXT_MEDUSA_SALES_CHANNEL_ID
      || "";

  return value || undefined;
}

/** List every published product of one type, with region-calculated prices. */
export async function listCatalogProducts(
  event: H3Event,
  type: CatalogProductType,
): Promise<MedusaProduct[]> {
  const sdk = getMedusa(event);
  const regionId = await getRegionId(event);

  const { products } = await sdk.store.product.list({
    region_id: regionId,
    limit: 100,
    fields: PRODUCT_FIELDS,
  });

  return (products as unknown as MedusaProduct[]).filter(
    product => product.type?.value === type,
  );
}

/**
 * Fetch catalog products by their Medusa ids in one request. Used to enrich
 * cart line items, whose cart response only exposes a subset of product fields.
 */
export async function listProductsByIds(
  event: H3Event,
  ids: string[],
): Promise<MedusaProduct[]> {
  if (!ids.length) {
    return [];
  }

  const sdk = getMedusa(event);
  const regionId = await getRegionId(event);

  const { products } = await sdk.store.product.list({
    id: ids,
    region_id: regionId,
    limit: 100,
    fields: PRODUCT_FIELDS,
  });

  return products as unknown as MedusaProduct[];
}

/**
 * Resolve a product by its Medusa handle or by its legacy numeric catalog id.
 * Numeric ids are still supported so old links keep working.
 */
export async function findCatalogProduct(
  event: H3Event,
  type: CatalogProductType,
  idOrHandle: string,
): Promise<MedusaProduct | null> {
  const value = idOrHandle.trim();

  if (!value) {
    return null;
  }

  if (/^\d+$/.test(value)) {
    const legacyId = Number(value);
    const products = await listCatalogProducts(event, type);

    return (
      products.find(product => Number(product.metadata?.legacy_id) === legacyId)
      ?? null
    );
  }

  const sdk = getMedusa(event);
  const regionId = await getRegionId(event);

  const { products } = await sdk.store.product.list({
    region_id: regionId,
    handle: value,
    limit: 1,
    fields: PRODUCT_FIELDS,
  });

  const product = (products as unknown as MedusaProduct[])[0] ?? null;

  return product?.type?.value === type ? product : null;
}

function metadataString(
  metadata: Record<string, unknown> | null | undefined,
  key: string,
): string {
  const value = metadata?.[key];
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

function variantAmount(variant: MedusaVariant | undefined): number {
  const amount = Number(variant?.calculated_price?.calculated_amount ?? 0);
  return Number.isFinite(amount) ? amount : 0;
}

function licenseCodeFromVariant(
  variant: MedusaVariant,
): LicenseCode | null {
  return licenseCodeFromValues(variant.title, variant.sku);
}

/** Map a variant title or SKU suffix to a license code. */
export function licenseCodeFromValues(
  title?: string | null,
  sku?: string | null,
): LicenseCode | null {
  const normalizedTitle = String(title ?? "").trim().toLowerCase();
  if (LICENSE_BY_TITLE[normalizedTitle]) {
    return LICENSE_BY_TITLE[normalizedTitle];
  }

  const skuSuffix = String(sku ?? "").split("-").pop()?.toUpperCase();
  if (skuSuffix === "BSC" || skuSuffix === "PRE" || skuSuffix === "UNL") {
    return skuSuffix;
  }

  return null;
}

export function beatFromProduct(product: MedusaProduct): Beat {
  const licenses: Partial<Record<LicenseCode, BeatLicense>> = {};

  for (const variant of product.variants ?? []) {
    const code = licenseCodeFromVariant(variant);
    if (!code) continue;

    licenses[code] = {
      variantId: variant.id,
      amount: variantAmount(variant),
    };
  }

  return {
    id: Number(product.metadata?.legacy_id ?? 0),
    title: product.title,
    tags: metadataString(product.metadata, "tags"),
    bpmkey: metadataString(product.metadata, "bpmkey"),
    cover:
      metadataString(product.metadata, "cover_url") || product.thumbnail || "",
    sample: metadataString(product.metadata, "sample_url"),
    isPaid: Boolean(product.metadata?.is_paid),
    Purchase: "BSC",
    handle: product.handle,
    productId: product.id,
    licenses,
  };
}

export function drumkitFromProduct(product: MedusaProduct): Drumkit {
  const variant = product.variants?.[0];
  const price = variantAmount(variant);
  const isFree = price <= 0;

  return {
    id: Number(product.metadata?.legacy_id ?? 0),
    title: product.title,
    type: metadataString(product.metadata, "drumkit_type"),
    about: metadataString(product.metadata, "about"),
    image:
      metadataString(product.metadata, "cover_url") || product.thumbnail || "",
    sample: metadataString(product.metadata, "sample_url"),
    price,
    dprice: isFree ? "FREE" : `$${price.toFixed(2)}`,
    isFree,
    handle: product.handle,
    productId: product.id,
    variantId: variant?.id,
  };
}
