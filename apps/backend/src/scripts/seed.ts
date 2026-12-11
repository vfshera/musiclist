import { readFileSync, existsSync } from "node:fs"
import path from "node:path"
import { zipSync, strToU8 } from "fflate"
import { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createProductTypesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateProductsWorkflow,
  updateRegionsWorkflow,
  updateStoresWorkflow,
  uploadFilesWorkflow,
} from "@medusajs/medusa/core-flows"
import {
  beats as beatFixtures,
  drumkits as drumkitFixtures,
  prices as priceFixtures,
} from "@musiclist/catalog"
import attachDigitalProductWorkflow from "../workflows/attach-digital-product"
import { MediaType } from "../modules/digital-product/types"

const SALES_CHANNEL_NAME = "Musiclist Storefront"
const STOCK_LOCATION_NAME = "Musiclist Digital Warehouse"
const FULFILLMENT_SET_NAME = "Musiclist Digital Delivery"
const SHIPPING_OPTION_NAME = "Digital Delivery"
const REGION_NAME = "United States"
const CURRENCY_CODE = "usd"
const COUNTRY_CODE = "us"
const SYSTEM_PAYMENT_PROVIDER = "pp_system_default"
const DIGITAL_PROVIDER_ID = "digital_digital"
const BEAT_TYPE = "Beat"
const DRUMKIT_TYPE = "Drumkit"
const LICENSE_OPTION = "License"
const DRUMKIT_OPTION = "Format"
const DRUMKIT_OPTION_VALUE = "Digital Download"

type LicenseCode = "BSC" | "PRE" | "UNL"

const LICENSE_CODES: LicenseCode[] = ["BSC", "PRE", "UNL"]

const LICENSE_NAMES: Record<LicenseCode, string> = {
  BSC: "Basic",
  PRE: "Premium",
  UNL: "Unlimited",
}

type SeedVariant = {
  id: string
  sku: string | null
  metadata: Record<string, unknown> | null
  digital_product?: { id: string } | null
}

type SeedProduct = {
  id: string
  handle: string
  metadata: Record<string, unknown> | null
  variants?: SeedVariant[]
}

type UploadedAsset = {
  id: string
  url: string
}

type SeedApiKey = {
  id: string
  token: string
  sales_channels?: ({ id: string } | null)[] | null
}

type SeedStockLocation = {
  id: string
  fulfillment_providers?: ({ id: string } | null)[] | null
  sales_channels?: ({ id: string } | null)[] | null
}

type SeedFulfillmentSet = {
  id: string
  location?: { id: string } | null
}

type SeedProductType = {
  id: string
  value: string
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function beatHandle(id: number): string {
  return slugify(beatFixtures.find((beat) => beat.id === id)!.title)
}

function drumkitHandle(id: number): string {
  return slugify(drumkitFixtures.find((kit) => kit.id === id)!.title)
}

function beatSku(id: number, code: LicenseCode): string {
  return `BEAT-${String(id).padStart(2, "0")}-${code}`
}

function drumkitSku(id: number): string {
  return `KIT-${String(id).padStart(2, "0")}`
}

function licenseAmount(code: LicenseCode): number {
  return Number(priceFixtures.find((price) => price.code === code)!.amount)
}

function beatLicenseAmount(beatId: number, code: LicenseCode): number {
  const beat = beatFixtures.find((item) => item.id === beatId)!
  return beat.isPaid ? licenseAmount(code) : 0
}

function mediaTypeForFile(file: string): string {
  if (file.endsWith(".svg")) return "image/svg+xml"
  if (file.endsWith(".wav")) return "audio/wav"
  if (file.endsWith(".zip")) return "application/zip"
  return "application/octet-stream"
}

function storageRoot(): string {
  const candidates = [
    path.resolve(process.cwd(), "..", "storefront", "public", "storage"),
    path.resolve(process.cwd(), "apps", "storefront", "public", "storage"),
    path.resolve(__dirname, "..", "..", "..", "..", "apps", "storefront", "public", "storage"),
  ]

  const found = candidates.find((candidate) => existsSync(candidate))
  if (!found) {
    throw new Error(
      `Could not find the storefront storage directory. Looked in:\n${candidates.join("\n")}`
    )
  }

  return found
}

function readStorageFile(relativePath: string): string {
  const absolutePath = path.join(
    storageRoot(),
    relativePath.replace(/^\/storage\//, "")
  )
  return readFileSync(absolutePath).toString("base64")
}

async function uploadAsset(
  container: ExecArgs["container"],
  filename: string,
  content: string,
  access: "public" | "private"
): Promise<UploadedAsset> {
  const { result } = await uploadFilesWorkflow(container).run({
    input: {
      files: [
        {
          filename,
          mimeType: mediaTypeForFile(filename),
          content,
          access,
        },
      ],
    },
  })

  const file = result[0]
  return { id: file.id, url: file.url }
}

function placeholderZip(name: string, sku: string): string {
  const readme = [
    `Musiclist placeholder pack`,
    ``,
    `Name: ${name}`,
    `SKU: ${sku}`,
    ``,
    `This ZIP is a development placeholder generated by the seed script.`,
    `It exists so the private download flow can be exercised end to end.`,
    ``,
  ].join("\n")

  const archive = zipSync({
    "README.txt": strToU8(readme),
  })

  return Buffer.from(archive).toString("base64")
}

async function ensureRegion(container: ExecArgs["container"]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: regions } = await query.graph({
    entity: "region",
    fields: [
      "id",
      "name",
      "currency_code",
      "countries.iso_2",
      "payment_providers.id",
    ],
  })

  const existing = regions.find(
    (region) =>
      region.currency_code === CURRENCY_CODE &&
      (region.countries ?? []).some((country) => country?.iso_2 === COUNTRY_CODE)
  )

  if (existing) {
    const hasProvider = (existing.payment_providers ?? []).some(
      (provider) => provider?.id === SYSTEM_PAYMENT_PROVIDER
    )
    const hasCountry = (existing.countries ?? []).some(
      (country) => country?.iso_2 === COUNTRY_CODE
    )

    if (!hasProvider || !hasCountry) {
      await updateRegionsWorkflow(container).run({
        input: {
          selector: { id: existing.id },
          update: {
            name: existing.name || REGION_NAME,
            countries: [COUNTRY_CODE],
            payment_providers: [SYSTEM_PAYMENT_PROVIDER],
          },
        },
      })
    }

    return existing
  }

  const { result } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: REGION_NAME,
          currency_code: CURRENCY_CODE,
          countries: [COUNTRY_CODE],
          payment_providers: [SYSTEM_PAYMENT_PROVIDER],
        },
      ],
    },
  })

  return result[0]
}

async function ensureTaxRegion(container: ExecArgs["container"]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: taxRegions } = await query.graph({
    entity: "tax_region",
    fields: ["id", "country_code", "tax_rates.id", "tax_rates.rate"],
    filters: { country_code: COUNTRY_CODE },
  })

  if (taxRegions.length) {
    return taxRegions[0]
  }

  const { result } = await createTaxRegionsWorkflow(container).run({
    input: [
      {
        country_code: COUNTRY_CODE,
        provider_id: "tp_system",
        default_tax_rate: {
          rate: 0,
          code: "zero",
          name: "Zero tax",
        },
      },
    ],
  })

  return result[0]
}

async function ensureSalesChannel(container: ExecArgs["container"]) {
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL)

  const existing = await salesChannelModuleService.listSalesChannels({
    name: SALES_CHANNEL_NAME,
  })

  if (existing.length) {
    return existing[0]
  }

  const { result } = await createSalesChannelsWorkflow(container).run({
    input: {
      salesChannelsData: [{ name: SALES_CHANNEL_NAME }],
    },
  })

  return result[0]
}

async function ensureApiKey(
  container: ExecArgs["container"],
  salesChannelId: string
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: apiKeys } = await query.graph({
    entity: "api_key",
    fields: ["id", "title", "type", "token", "sales_channels.id"],
    filters: { type: "publishable" },
  })

  let apiKey: SeedApiKey | undefined = apiKeys[0]

  if (!apiKey) {
    const { result } = await createApiKeysWorkflow(container).run({
      input: {
        api_keys: [
          {
            title: "Musiclist Storefront",
            type: "publishable",
            created_by: "seed",
          },
        ],
      },
    })
    apiKey = result[0] as SeedApiKey
  }

  const linked = (apiKey.sales_channels ?? []).some(
    (channel) => channel?.id === salesChannelId
  )

  if (!linked) {
    await linkSalesChannelsToApiKeyWorkflow(container).run({
      input: {
        id: apiKey.id,
        add: [salesChannelId],
      },
    })
  }

  return apiKey
}

async function ensureStockLocation(
  container: ExecArgs["container"],
  salesChannelId: string
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)

  const { data: locations } = await query.graph({
    entity: "stock_location",
    fields: [
      "id",
      "name",
      "fulfillment_providers.id",
      "fulfillment_sets.id",
      "sales_channels.id",
    ],
    filters: { name: STOCK_LOCATION_NAME },
  })

  let location: SeedStockLocation | undefined = locations[0]

  if (!location) {
    const { result } = await createStockLocationsWorkflow(container).run({
      input: {
        locations: [
          {
            name: STOCK_LOCATION_NAME,
            address: {
              address_1: "",
              city: "Remote",
              country_code: "US",
            },
          },
        ],
      },
    })
    location = result[0] as SeedStockLocation
  }

  const hasProvider = (location.fulfillment_providers ?? []).some(
    (provider) => provider?.id === DIGITAL_PROVIDER_ID
  )

  if (!hasProvider) {
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
      [Modules.FULFILLMENT]: { fulfillment_provider_id: DIGITAL_PROVIDER_ID },
    })
  }

  const hasSalesChannel = (location.sales_channels ?? []).some(
    (channel) => channel?.id === salesChannelId
  )

  if (!hasSalesChannel) {
    await linkSalesChannelsToStockLocationWorkflow(container).run({
      input: {
        id: location.id,
        add: [salesChannelId],
      },
    })
  }

  return location
}

async function ensureFulfillment(
  container: ExecArgs["container"],
  stockLocationId: string
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT)

  const { data: fulfillmentSets } = await query.graph({
    entity: "fulfillment_set",
    fields: ["id", "name", "type", "service_zones.id", "location.id"],
    filters: { name: FULFILLMENT_SET_NAME },
  })

  let fulfillmentSet: SeedFulfillmentSet | undefined = fulfillmentSets[0]

  if (!fulfillmentSet) {
    fulfillmentSet = (await fulfillmentModuleService.createFulfillmentSets({
      name: FULFILLMENT_SET_NAME,
      type: "digital",
      service_zones: [
        {
          name: REGION_NAME,
          geo_zones: [
            {
              country_code: COUNTRY_CODE,
              type: "country",
            },
          ],
        },
      ],
    })) as SeedFulfillmentSet
  }

  if (fulfillmentSet.location?.id !== stockLocationId) {
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: stockLocationId },
      [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
    })
  }

  return fulfillmentSet
}

async function ensureShippingProfile(
  container: ExecArgs["container"]
): Promise<{ id: string }> {
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT)

  const profiles = await fulfillmentModuleService.listShippingProfiles({
    type: "default",
  })

  if (profiles.length) {
    return profiles[0]
  }

  return fulfillmentModuleService.createShippingProfiles({
    name: "Default Shipping Profile",
    type: "default",
  })
}

async function ensureShippingOption(
  container: ExecArgs["container"],
  fulfillmentSetId: string,
  shippingProfileId: string,
  regionId: string
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT)

  const existing = await fulfillmentModuleService.listShippingOptions({
    name: SHIPPING_OPTION_NAME,
  })

  if (existing.length) {
    return existing[0]
  }

  const { data: fulfillmentSets } = await query.graph({
    entity: "fulfillment_set",
    fields: ["id", "service_zones.id"],
    filters: { id: fulfillmentSetId },
  })

  const serviceZoneId = fulfillmentSets[0]?.service_zones?.[0]?.id

  if (!serviceZoneId) {
    throw new Error("The digital fulfillment set has no service zone.")
  }

  const { result } = await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: SHIPPING_OPTION_NAME,
        price_type: "flat",
        provider_id: DIGITAL_PROVIDER_ID,
        service_zone_id: serviceZoneId,
        shipping_profile_id: shippingProfileId,
        type: {
          label: "Digital",
          description: "Instant digital delivery",
          code: "digital",
        },
        prices: [
          {
            region_id: regionId,
            amount: 0,
          },
        ],
        rules: [
          {
            attribute: "enabled_in_store",
            value: "true",
            operator: "eq",
          },
          {
            attribute: "is_return",
            value: "false",
            operator: "eq",
          },
        ],
      },
    ],
  })

  return result[0]
}

async function ensureProductTypes(container: ExecArgs["container"]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: productTypes } = await query.graph({
    entity: "product_type",
    fields: ["id", "value"],
  })

  const byValue = new Map<string, SeedProductType>(
    productTypes.map((type) => [type.value, type])
  )
  const missing = [BEAT_TYPE, DRUMKIT_TYPE].filter(
    (value) => !byValue.has(value)
  )

  if (missing.length) {
    const { result } = await createProductTypesWorkflow(container).run({
      input: {
        product_types: missing.map((value) => ({ value })),
      },
    })

    for (const type of result) {
      byValue.set(type.value, type as SeedProductType)
    }
  }

  return {
    beat: byValue.get(BEAT_TYPE)!,
    drumkit: byValue.get(DRUMKIT_TYPE)!,
  }
}

async function loadSeedProducts(container: ExecArgs["container"]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const handles = [
    ...beatFixtures.map((beat) => beatHandle(beat.id)),
    ...drumkitFixtures.map((kit) => drumkitHandle(kit.id)),
  ]

  const { data: products } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "handle",
      "metadata",
      "variants.id",
      "variants.sku",
      "variants.metadata",
      "variants.digital_product.id",
    ],
    filters: { handle: handles },
  })

  return products as SeedProduct[]
}

async function ensureBeatProducts(
  container: ExecArgs["container"],
  typeId: string,
  salesChannelId: string,
  existingProducts: SeedProduct[]
) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const existingByLegacyId = new Map<number, SeedProduct>()
  const beatHandles = new Set(beatFixtures.map((beat) => beatHandle(beat.id)))

  for (const product of existingProducts) {
    if (!beatHandles.has(product.handle)) {
      continue
    }

    const legacyId = Number(product.metadata?.legacy_id)
    if (Number.isInteger(legacyId)) {
      existingByLegacyId.set(legacyId, product)
    }
  }

  for (const beat of beatFixtures) {
    const handle = beatHandle(beat.id)
    const existing = existingByLegacyId.get(beat.id)
    const licenseAmounts = Object.fromEntries(
      LICENSE_CODES.map((code) => [code, beatLicenseAmount(beat.id, code)])
    ) as Record<LicenseCode, number>

    if (existing) {
      const existingBySku = new Map(
        (existing.variants ?? []).map((variant) => [variant.sku, variant])
      )

      const variants = LICENSE_CODES.map((code) => {
        const variant = existingBySku.get(beatSku(beat.id, code))
        if (!variant) {
          throw new Error(
            `Existing beat "${beat.title}" is missing the ${code} variant.`
          )
        }

        return {
          id: variant.id,
          title: LICENSE_NAMES[code],
          sku: beatSku(beat.id, code),
          manage_inventory: false,
          metadata: {
            ...(variant.metadata ?? {}),
            license_code: code,
          },
          prices: [
            {
              currency_code: CURRENCY_CODE,
              amount: licenseAmounts[code],
            },
          ],
        }
      })

      await updateProductsWorkflow(container).run({
        input: {
          products: [
            {
              id: existing.id,
              title: beat.title,
              handle,
              status: ProductStatus.PUBLISHED,
              description: `${beat.bpmkey}. ${beat.tags}.`,
              thumbnail: String(existing.metadata?.cover_url ?? "") || undefined,
              images: existing.metadata?.cover_url
                ? [{ url: String(existing.metadata.cover_url) }]
                : undefined,
              type_id: typeId,
              metadata: {
                legacy_id: beat.id,
                catalog_no: `ML-${String(beat.id).padStart(3, "0")}`,
                bpmkey: beat.bpmkey,
                tags: beat.tags,
                is_paid: beat.isPaid,
                cover_url: existing.metadata?.cover_url,
                sample_url: existing.metadata?.sample_url,
                licenses: licenseAmounts,
              },
              variants,
              sales_channels: [{ id: salesChannelId }],
            },
          ],
        },
      })

      logger.info(`Updated beat ${beat.id}: ${beat.title}`)
      continue
    }

    const cover = await uploadAsset(
      container,
      `public/covers/beat-${String(beat.id).padStart(2, "0")}.svg`,
      readStorageFile(beat.cover),
      "public"
    )
    const sample = await uploadAsset(
      container,
      `public/samples/beat-${String(beat.id).padStart(2, "0")}.wav`,
      readStorageFile(beat.sample),
      "public"
    )

    await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: beat.title,
            handle,
            status: ProductStatus.PUBLISHED,
            description: `${beat.bpmkey}. ${beat.tags}.`,
            thumbnail: cover.url,
            images: [{ url: cover.url }],
            type_id: typeId,
            metadata: {
              legacy_id: beat.id,
              catalog_no: `ML-${String(beat.id).padStart(3, "0")}`,
              bpmkey: beat.bpmkey,
              tags: beat.tags,
              is_paid: beat.isPaid,
              cover_url: cover.url,
              sample_url: sample.url,
              licenses: licenseAmounts,
            },
            options: [
              {
                title: LICENSE_OPTION,
                values: LICENSE_CODES.map((code) => LICENSE_NAMES[code]),
              },
            ],
            variants: LICENSE_CODES.map((code) => ({
              title: LICENSE_NAMES[code],
              sku: beatSku(beat.id, code),
              manage_inventory: false,
              metadata: { license_code: code },
              options: { [LICENSE_OPTION]: LICENSE_NAMES[code] },
              prices: [
                {
                  currency_code: CURRENCY_CODE,
                  amount: licenseAmounts[code],
                },
              ],
            })),
            sales_channels: [{ id: salesChannelId }],
          },
        ],
      },
    })

    logger.info(`Created beat ${beat.id}: ${beat.title}`)
  }
}

async function ensureDrumkitProducts(
  container: ExecArgs["container"],
  typeId: string,
  salesChannelId: string,
  existingProducts: SeedProduct[]
) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const existingByLegacyId = new Map<number, SeedProduct>()
  const drumkitHandles = new Set(
    drumkitFixtures.map((kit) => drumkitHandle(kit.id))
  )

  for (const product of existingProducts) {
    if (!drumkitHandles.has(product.handle)) {
      continue
    }

    const legacyId = Number(product.metadata?.legacy_id)
    if (Number.isInteger(legacyId)) {
      existingByLegacyId.set(legacyId, product)
    }
  }

  for (const kit of drumkitFixtures) {
    const handle = drumkitHandle(kit.id)
    const existing = existingByLegacyId.get(kit.id)

    if (existing) {
      const variant = (existing.variants ?? []).find(
        (item) => item.sku === drumkitSku(kit.id)
      )

      if (!variant) {
        throw new Error(
          `Existing drumkit "${kit.title}" is missing its variant.`
        )
      }

      await updateProductsWorkflow(container).run({
        input: {
          products: [
            {
              id: existing.id,
              title: kit.title,
              handle,
              status: ProductStatus.PUBLISHED,
              description: kit.about,
              thumbnail: String(existing.metadata?.cover_url ?? "") || undefined,
              images: existing.metadata?.cover_url
                ? [{ url: String(existing.metadata.cover_url) }]
                : undefined,
              type_id: typeId,
              metadata: {
                legacy_id: kit.id,
                catalog_no: `KIT-${String(kit.id).padStart(2, "0")}`,
                drumkit_type: kit.type,
                about: kit.about,
                is_free: kit.isFree,
                cover_url: existing.metadata?.cover_url,
                sample_url: existing.metadata?.sample_url,
              },
              variants: [
                {
                  id: variant.id,
                  title: DRUMKIT_OPTION_VALUE,
                  sku: drumkitSku(kit.id),
                  manage_inventory: false,
                  metadata: {
                    ...(variant.metadata ?? {}),
                    drumkit_type: kit.type,
                  },
                  prices: [
                    {
                      currency_code: CURRENCY_CODE,
                      amount: kit.price,
                    },
                  ],
                },
              ],
              sales_channels: [{ id: salesChannelId }],
            },
          ],
        },
      })

      logger.info(`Updated drumkit ${kit.id}: ${kit.title}`)
      continue
    }

    const cover = await uploadAsset(
      container,
      `public/covers/kit-${String(kit.id).padStart(2, "0")}.svg`,
      readStorageFile(kit.image),
      "public"
    )
    const sample = await uploadAsset(
      container,
      `public/samples/kit-${String(kit.id).padStart(2, "0")}.wav`,
      readStorageFile(kit.sample),
      "public"
    )

    await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: kit.title,
            handle,
            status: ProductStatus.PUBLISHED,
            description: kit.about,
            thumbnail: cover.url,
            images: [{ url: cover.url }],
            type_id: typeId,
            metadata: {
              legacy_id: kit.id,
              catalog_no: `KIT-${String(kit.id).padStart(2, "0")}`,
              drumkit_type: kit.type,
              about: kit.about,
              is_free: kit.isFree,
              cover_url: cover.url,
              sample_url: sample.url,
            },
            options: [
              {
                title: DRUMKIT_OPTION,
                values: [DRUMKIT_OPTION_VALUE],
              },
            ],
            variants: [
              {
                title: DRUMKIT_OPTION_VALUE,
                sku: drumkitSku(kit.id),
                manage_inventory: false,
                metadata: { drumkit_type: kit.type },
                options: { [DRUMKIT_OPTION]: DRUMKIT_OPTION_VALUE },
                prices: [
                  {
                    currency_code: CURRENCY_CODE,
                    amount: kit.price,
                  },
                ],
              },
            ],
            sales_channels: [{ id: salesChannelId }],
          },
        ],
      },
    })

    logger.info(`Created drumkit ${kit.id}: ${kit.title}`)
  }
}

async function ensureDigitalProducts(container: ExecArgs["container"]) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const handles = [
    ...beatFixtures.map((beat) => beatHandle(beat.id)),
    ...drumkitFixtures.map((kit) => drumkitHandle(kit.id)),
  ]

  const { data: products } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "handle",
      "title",
      "variants.id",
      "variants.sku",
      "variants.title",
      "variants.digital_product.id",
    ],
    filters: { handle: handles },
  })

  const productsByHandle = new Map(products.map((product) => [product.handle, product]))

  for (const beat of beatFixtures) {
    const product = productsByHandle.get(beatHandle(beat.id))
    if (!product) continue

    for (const code of LICENSE_CODES) {
      const variant = (product.variants ?? []).find(
        (item) => item.sku === beatSku(beat.id, code)
      )

      if (!variant) continue
      if (variant.digital_product?.id) continue

      const filename = `private/zips/beat-${String(beat.id).padStart(2, "0")}-${code.toLowerCase()}.zip`
      const file = await uploadAsset(
        container,
        filename,
        placeholderZip(
          `${beat.title} — ${LICENSE_NAMES[code]}`,
          beatSku(beat.id, code)
        ),
        "private"
      )

      await attachDigitalProductWorkflow(container).run({
        input: {
          variant_id: variant.id,
          name: `${beat.title} — ${LICENSE_NAMES[code]}`,
          medias: [
            {
              type: MediaType.MAIN,
              file_id: file.id,
              filename: `${slugify(beat.title)}-${code.toLowerCase()}.zip`,
              mime_type: "application/zip",
            },
          ],
        },
      })

      logger.info(
        `Attached digital product to ${beat.title} (${LICENSE_NAMES[code]})`
      )
    }
  }

  for (const kit of drumkitFixtures) {
    const product = productsByHandle.get(drumkitHandle(kit.id))
    if (!product) continue

    const variant = (product.variants ?? []).find(
      (item) => item.sku === drumkitSku(kit.id)
    )

    if (!variant) continue
    if (variant.digital_product?.id) continue

    const filename = `private/zips/kit-${String(kit.id).padStart(2, "0")}.zip`
    const file = await uploadAsset(
      container,
      filename,
      placeholderZip(kit.title, drumkitSku(kit.id)),
      "private"
    )

    await attachDigitalProductWorkflow(container).run({
      input: {
        variant_id: variant.id,
        name: kit.title,
        medias: [
          {
            type: MediaType.MAIN,
            file_id: file.id,
            filename: `${slugify(kit.title)}.zip`,
            mime_type: "application/zip",
          },
        ],
      },
    })

    logger.info(`Attached digital product to ${kit.title}`)
  }
}

export default async function seedMusiclist({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const storeModuleService = container.resolve(Modules.STORE)

  logger.info("Seeding Musiclist store configuration...")

  const region = await ensureRegion(container)
  await ensureTaxRegion(container)

  const salesChannel = await ensureSalesChannel(container)
  const apiKey = await ensureApiKey(container, salesChannel.id)
  const stockLocation = await ensureStockLocation(
    container,
    salesChannel.id
  )
  const fulfillmentSet = await ensureFulfillment(container, stockLocation.id)
  const shippingProfile = await ensureShippingProfile(container)
  await ensureShippingOption(
    container,
    fulfillmentSet.id,
    shippingProfile.id,
    region.id
  )

  const [store] = await storeModuleService.listStores()

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        name: "Musiclist",
        supported_currencies: [
          {
            currency_code: CURRENCY_CODE,
            is_default: true,
          },
        ],
        default_sales_channel_id: salesChannel.id,
        default_region_id: region.id,
        default_location_id: stockLocation.id,
      },
    },
  })

  const productTypes = await ensureProductTypes(container)
  const existingProducts = await loadSeedProducts(container)

  logger.info("Seeding beats...")
  await ensureBeatProducts(
    container,
    productTypes.beat.id,
    salesChannel.id,
    existingProducts
  )

  logger.info("Seeding drumkits...")
  await ensureDrumkitProducts(
    container,
    productTypes.drumkit.id,
    salesChannel.id,
    existingProducts
  )

  logger.info("Seeding digital products...")
  await ensureDigitalProducts(container)

  logger.info("")
  logger.info("Musiclist seed complete.")
  logger.info(`  Region:              ${region.id} (${REGION_NAME}, ${CURRENCY_CODE})`)
  logger.info(`  Sales channel:       ${salesChannel.id} (${SALES_CHANNEL_NAME})`)
  logger.info(`  Publishable key:     ${apiKey.token}`)
  logger.info(`  Stock location:      ${stockLocation.id} (${STOCK_LOCATION_NAME})`)
  logger.info(`  Fulfillment set:     ${fulfillmentSet.id} (${FULFILLMENT_SET_NAME})`)
  logger.info(`  Products:            ${beatFixtures.length} beats, ${drumkitFixtures.length} drumkits`)
  logger.info(
    `  Digital products:    ${beatFixtures.length * LICENSE_CODES.length + drumkitFixtures.length} attached`
  )
}
