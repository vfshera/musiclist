# Medusa Backend and Digital Product Design

Status: proposed — write before scaffolding `apps/backend`
Last updated: 2026-12-09
Companion docs: [`MEDUSA-PLAN.md`](./MEDUSA-PLAN.md), [`TYPES.md`](./TYPES.md)

## 1. Scope

This document fixes the backend design before Phase 1 starts. It covers:

- The `apps/backend` layout and runtime configuration.
- The custom digital-product data model, module links, workflows, and API routes.
- The guest purchase and secure download flow.
- File storage layout and bucket policy.
- Catalog seeding and the Medusa Admin experience.
- The storefront BFF contract that consumes these routes.

The commerce catalog, cart, checkout, order, payment, and fulfillment primitives stay in Medusa. Nuxt remains the storefront and keeps the blog/gallery admin.

### Goals

1. One guest checkout flow for paid beats, free beats, paid drumkits, and free drumkits.
2. Every purchased variant resolves to a private ZIP.
3. Downloads require the Medusa order ID **and** the email used at checkout.
4. Private files are never reachable without a short-lived signed URL.
5. The catalog, prices, and orders are manageable from Medusa Admin.
6. Development uses the same infrastructure shape as production, with local substitutes.

### Non-goals

- Customer accounts, order history, and account-bound downloads.
- Stripe. The system payment provider (`pp_system_default`) is the first implementation.
- Tax calculation. Digital goods are zero-rated in the US region.
- A custom storefront admin for commerce. Medusa Admin owns that.
- Multi-currency and localization.

## 2. Architecture

```text
Browser
  │
  ├─ https://musiclist.localhost ──────────► Nuxt / Nitro :3000
  │                                            │ @medusajs/js-sdk (server only)
  │                                            │ publishable key never sent to browser
  │                                            ▼
  ├─ https://api.musiclist.localhost ──────► Medusa Store API :9400
  ├─ https://admin.musiclist.localhost ────► Medusa Admin :9400/app
  └─ https://files.musiclist.localhost ────► RustFS S3 :9200 (public covers, signed ZIPs)
```

- The browser talks to Nuxt BFF routes, not directly to Medusa.
- Nuxt server routes hold `NUXT_MEDUSA_URL` and `NUXT_MEDUSA_PUBLISHABLE_KEY`.
- Medusa owns all commerce state. Nuxt owns presentation and content.
- Caddy terminates TLS for all hosts. No hosts-file edits.

The Store API is still exposed at `api.musiclist.localhost` for acceptance checks and future clients. Exposure is not a secret leak: publishable keys are designed to be public. The BFF simply avoids putting one in the browser bundle.

## 3. Backend layout

```text
apps/backend/
├── src/
│   ├── admin/
│   │   ├── components/digital-product-form/
│   │   ├── routes/digital-products/page.tsx
│   │   ├── routes/digital-products/[id]/page.tsx
│   │   └── widgets/product-digital-asset.tsx
│   ├── api/
│   │   ├── admin/digital-products/route.ts
│   │   ├── admin/digital-products/[id]/route.ts
│   │   ├── admin/digital-products/[id]/media/route.ts
│   │   ├── admin/digital-products/upload/[type]/route.ts
│   │   ├── store/digital-products/[id]/preview/route.ts
│   │   ├── store/orders/[id]/digital-downloads/route.ts
│   │   └── middlewares.ts
│   ├── links/
│   │   ├── digital-product-variant.ts
│   │   └── digital-product-order.ts
│   ├── modules/
│   │   ├── digital-product/
│   │   │   ├── models/
│   │   │   ├── migrations/
│   │   │   ├── types/index.ts
│   │   │   ├── service.ts
│   │   │   └── index.ts
│   │   ├── digital-product-fulfillment/
│   │   └── notification-smtp/
│   ├── scripts/seed.ts
│   ├── subscribers/
│   │   ├── handle-product-deleted.ts
│   │   └── handle-digital-order.ts
│   ├── workflows/
│   │   ├── attach-digital-product/
│   │   ├── create-digital-product-order/
│   │   ├── fulfill-digital-order/
│   │   └── delete-product-digital-products/
│   └── utils/
│       ├── digital-files.ts
│       └── download-access.ts
├── medusa-config.ts
├── .env.example
├── package.json
└── tsconfig.json
```

The directory stays close to the official digital-products recipe. The main deviation is that digital products attach to **existing** variants instead of creating a new product.

## 4. Runtime configuration

### 4.1 `medusa-config.ts`

```ts
import { defineConfig, Modules } from "@medusajs/framework/utils"

export default defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: process.env.REDIS_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  modules: [
    { resolve: "./src/modules/digital-product" },
    {
      resolve: "@medusajs/medusa/file",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/file-s3",
            id: "s3",
            options: {
              file_url: process.env.S3_FILE_URL,
              access_key_id: process.env.S3_ACCESS_KEY_ID,
              secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
              region: process.env.S3_REGION,
              bucket: process.env.S3_BUCKET,
              endpoint: process.env.S3_ENDPOINT,
              acl: false, // bucket policy controls public access; S3 Block Public Access stays on where possible
              download_file_duration: 600, // 10-minute signed URLs
              additional_client_config: {
                forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
              },
            },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/fulfillment",
      options: {
        providers: [
          { resolve: "@medusajs/medusa/fulfillment-manual", id: "manual" },
          { resolve: "./src/modules/digital-product-fulfillment", id: "digital" },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          {
            resolve: "./src/modules/notification-smtp",
            id: "smtp",
            options: {
              host: process.env.SMTP_HOST,
              port: Number(process.env.SMTP_PORT ?? 2525),
              secure: process.env.SMTP_SECURE === "true",
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS,
              from: process.env.SMTP_FROM,
            },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/caching",
      options: {
        providers: [
          {
            resolve: "@medusajs/caching-redis",
            id: "caching-redis",
            is_default: true,
            options: { redisUrl: process.env.REDIS_URL },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/event-bus-redis",
      options: { redisUrl: process.env.REDIS_URL },
    },
    {
      resolve: "@medusajs/medusa/workflow-engine-redis",
      options: { redis: { redisUrl: process.env.REDIS_URL } },
    },
    {
      resolve: "@medusajs/medusa/locking",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/locking-redis",
            id: "locking-redis",
            is_default: true,
            options: { redisUrl: process.env.REDIS_URL },
          },
        ],
      },
    },
  ],
})
```

Notes:

- Redis modules are used in dev too. Valkey is part of `docker-compose.yml`, so this avoids a dev/prod configuration drift.
- The system payment provider needs no module registration. It is enabled per region in the seed.
- The SMTP provider is custom and small. Medusa ships only the local and SendGrid notification providers; Mailpit and Resend-over-SMTP both need this provider.
- The File Module accepts exactly one provider. The S3 provider is used in every environment, including dev, because private presigned downloads require it.

### 4.2 Environment variables

```dotenv
DATABASE_URL=postgres://medusa:medusa@localhost:5633/medusa
JWT_SECRET=replace-me
COOKIE_SECRET=replace-me
# Medusa's default 9000 falls inside a reserved Windows port range here.
PORT=9400

STORE_CORS=https://musiclist.localhost
ADMIN_CORS=https://admin.musiclist.localhost
AUTH_CORS=https://musiclist.localhost,https://admin.musiclist.localhost

REDIS_URL=redis://localhost:6379

# Must be the browser-visible HTTPS origin; presigned URLs embed this host.
S3_ENDPOINT=https://files.musiclist.localhost
S3_FILE_URL=https://files.musiclist.localhost/musiclist
S3_BUCKET=musiclist
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=musiclist
S3_SECRET_ACCESS_KEY=replace-me
S3_FORCE_PATH_STYLE=true

SMTP_HOST=localhost
SMTP_PORT=2525
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=Musiclist <orders@musiclist.localhost>

# Used by the seed to print a stable key; optional.
SEED_PUBLISHABLE_KEY=
```

`S3_ENDPOINT` must match the host used inside generated URLs. In production compose, the backend can reach the public `files.` host through Caddy. If that indirect route is undesirable, keep a single public file origin in front of the S3 endpoint and sign against it.

### 4.3 Caddy additions

```caddyfile
files.musiclist.localhost {
	reverse_proxy localhost:9200
}
```

RustFS publishes its S3 API on `9200` (console on `9201`); only object delivery is proxied. Public object URLs and signed URLs are both HTTPS, so the storefront has no mixed-content problems.

## 5. Data model

### 5.1 Reused Medusa models

| Medusa model | Use |
|---|---|
| `product` | Beat or drumkit. `metadata.legacy_id` preserves the old numeric ID. |
| `product_variant` | Beat license (Basic/Premium/Unlimited) or drumkit download. |
| `product_option` / `product_option_value` | Global `License` option with values `Basic`, `Premium`, `Unlimited`. |
| `price` | USD amount per variant in the US region. Free items use `0`. |
| `sales_channel` | `Musiclist Storefront`. |
| `region` | United States / USD, zero tax, `pp_system_default`. |
| `shipping_profile` / `shipping_option` | Digital delivery only. |
| `order` | Source of truth for the purchase. The order ID is the guest credential. |

Beat variant metadata includes `license_code` (`BSC`, `PRE`, `UNL`) so the storefront can map legacy license data without parsing titles.

### 5.2 Custom module: `digital-product`

```ts
// src/modules/digital-product/models/digital-product.ts
const DigitalProduct = model.define("digital_product", {
  id: model.id().primaryKey(),
  name: model.text(),
  medias: model.hasMany(() => DigitalProductMedia, { mappedBy: "digitalProduct" }),
  orders: model.manyToMany(() => DigitalProductOrder, { mappedBy: "products" }),
}).cascades({ delete: ["medias"] })
```

```ts
// src/modules/digital-product/models/digital-product-media.ts
const DigitalProductMedia = model.define("digital_product_media", {
  id: model.id().primaryKey(),
  type: model.enum(MediaType),       // "main" | "preview"
  fileId: model.text(),              // S3 object key
  filename: model.text(),            // friendly original name
  mimeType: model.text(),
  digitalProduct: model.belongsTo(() => DigitalProduct, { mappedBy: "medias" }),
})
```

```ts
// src/modules/digital-product/models/digital-product-order.ts
const DigitalProductOrder = model.define("digital_product_order", {
  id: model.id().primaryKey(),
  status: model.enum(OrderStatus),   // "pending" | "sent"
  products: model.manyToMany(() => DigitalProduct, {
    mappedBy: "orders",
    pivotTable: "digitalproduct_digitalproductorders",
  }),
})
```

Design choices:

- `filename` is added so downloads and admin lists show a human name, not an S3 key.
- A digital product is a file bundle, not a catalog product. It has no price or status.
- `DigitalProductOrder` is the purchase record. It exists only after a successful cart completion.
- `OrderStatus.SENT` is set after the delivery notification succeeds. It is an operational signal, not the download gate; the order link is the gate.

### 5.3 Links

```ts
// digital_product ↔ product_variant: one digital bundle per variant
defineLink(
  { linkable: DigitalProductModule.linkable.digitalProduct, deleteCascade: true },
  ProductModule.linkable.productVariant
)

// digital_product_order ↔ order: one digital purchase record per order
defineLink(
  { linkable: DigitalProductModule.linkable.digitalProductOrder, deleteCascade: true },
  OrderModule.linkable.order
)
```

Both links are one-to-one. This is sufficient because each sellable variant has exactly one downloadable bundle.

Queries can then traverse:

```text
order → digital_product_order → products → medias
order → items → variant → digital_product → medias
customer → orders → digital_product_order → products → medias (future use)
```

## 6. File storage

### 6.1 One bucket, two prefixes

```text
musiclist/
├── public/
│   ├── covers/beat-01-<ulid>.svg
│   ├── covers/kit-01-<ulid>.svg
│   └── samples/beat-01-<ulid>.wav
└── private/
    └── zips/midnight-drive-basic-<ulid>.zip
```

- One bucket works because object access is controlled by key prefix plus bucket policy, not by bucket boundaries.
- Public objects are served through `https://files.musiclist.localhost/musiclist/public/...`.
- Private objects are only reachable through a presigned `GET`.
- Upload routes prefix the filename before handing it to `uploadFilesWorkflow`:
  - `main` → `private/zips/...`
  - `preview` → `public/previews/...`
  - cover/sample seed assets → `public/covers/...`, `public/samples/...`

On Windows, Node does not resolve arbitrary `*.localhost` names even though browsers and curl do. In development, `medusa-config.ts` detects a `*.localhost` S3 endpoint, connects to `127.0.0.1` while keeping the public host in requests and signatures, and skips certificate verification only on that loopback agent. Production endpoints are unaffected.

### 6.2 Bucket policy

Anonymous read is allowed on `public/*` only. `private/*` has no anonymous grant.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::musiclist/public/*"
    }
  ]
}
```

No statement grants anonymous access to `private/*`, so unsigned reads get `403`. Do not add an explicit `Deny` for `private/*`: a deny on `Principal: "*"` also overrides presigned requests, breaking downloads.

For development, RustFS owns the bucket. The one-off `rustfs-init` compose service applies `deploy/s3-bucket-policy.json` with the AWS CLI:

```yaml
rustfs-init:
  image: amazon/aws-cli:latest
  depends_on:
    - rustfs
  environment:
    AWS_ACCESS_KEY_ID: musiclist
    AWS_SECRET_ACCESS_KEY: ${RUSTFS_SECRET_KEY:-musiclist-dev-only-secret}
    AWS_DEFAULT_REGION: us-east-1
    AWS_ENDPOINT_URL: http://rustfs:9000
  entrypoint: >
    /bin/sh -c "
    until aws s3api list-buckets >/dev/null 2>&1; do sleep 2; done;
    aws s3api create-bucket --bucket musiclist || true;
    aws s3api put-bucket-policy --bucket musiclist --policy file:///policy.json;
    "
  volumes:
    - ./deploy/s3-bucket-policy.json:/policy.json:ro
```

Production applies the same JSON to the real S3 bucket with the cloud provider's CLI or IaC.

The S3 provider is configured with `acl: false`; access is governed by bucket policy, not object ACLs. This avoids depending on object ACL support in the S3 emulator and works with S3 buckets that have Block Public Access enabled.

### 6.3 Public URLs versus presigned URLs

From the v2.23 File Module implementation:

- `upload()` returns a public `url` (`file_url/key`) and a `key` (the file ID).
- `retrieveFile(id)` **always** returns a presigned URL, even for public files.

Therefore:

- Store the `upload()` result URL for covers and samples in product data. Do not call `retrieveFile` for those at render time.
- Store the `key` as `digital_product_media.fileId`. Call `retrieveFile(fileId)` only when issuing a download. The returned URL expires after `download_file_duration` (600 seconds).
- Never return `fileId` or any permanent object path from a store route.

The S3 provider's `getPresignedDownloadUrl` does not set a `Content-Disposition` header. Friendly ZIP names are therefore baked into the upload filename (`Midnight-Drive-Basic.zip` → `Midnight-Drive-Basic-<ulid>.zip`). The download UI shows the friendly `filename` from the media row.

## 7. Workflows

### 7.1 Attach a digital product to an existing variant

The recipe's `createDigitalProductWorkflow` creates a new Medusa product. Ours must not. The adapted workflow:

```text
attachDigitalProductWorkflow
  ├─ createDigitalProductStep            (module service)
  ├─ createDigitalProductMediasStep      (module service)
  └─ createRemoteLinkStep                (digital_product ↔ product_variant)
```

Input:

```ts
{
  variant_id: string
  name: string
  medias: Array<{
    type: "main" | "preview"
    file_id: string
    filename: string
    mime_type: string
  }>
}
```

Validation:

- Variant must exist.
- No existing digital product may be linked to the variant; return 409 instead of silently replacing.
- At least one `main` media is required.
- File keys must start with `private/` for `main` and `public/` for `preview`.

Compensation deletes the created media and digital product if the link step fails.

### 7.2 Complete a cart with digital products

This follows the recipe, with two additions:

```text
acquireLockStep(cart_id)
completeCartWorkflow
useQueryGraphStep(order + items.variant.digital_product.*)
useQueryGraphStep(existing digital product order link)
when(order has digital items && no existing link)
  createDigitalProductOrderStep(status = pending)
  createRemoteLinkStep(digital_product_order ↔ order)
  createOrderFulfillmentWorkflow(items with digital products)
  emitEventStep("digital_product_order.created")
releaseLockStep(cart_id)
```

Additions:

- Only items whose variant has a linked digital product are fulfilled. Mixing digital and physical items is not supported by this store, but the filter keeps the workflow safe.
- The idempotency check makes repeated `complete-digital` calls for the same cart return the same digital order instead of duplicating it.
- If the cart has no digital items, the workflow still completes the cart and returns the order without a digital order.

Route: `POST /store/carts/:id/complete-digital` → `{ type: "order", order, digital_product_order? }`.

### 7.3 Fulfill a digital order

Event subscriber `handle-digital-order` listens for `digital_product_order.created` and runs:

```text
useQueryGraphStep(digital_product_order + products.medias + order)
sendDigitalOrderNotificationStep
  → resolve main media
  → build short-lived download links
  → create notification (channel: email, template: digital-order)
updateDigitalProductOrdersStep(status = sent)
markOrderFulfillmentAsDeliveredWorkflow(no_notification = true)
```

- The email contains links to the Nuxt `/downloads?order=...` page, not raw signed URLs. Raw URLs expire and would leak into inbox history.
- If notification sending fails, the workflow engine retries. The digital product order stays `pending` until a send succeeds.
- The subscriber is asynchronous; checkout never blocks on email delivery.

### 7.4 Delete digital products when a product is deleted

Same as the recipe:

```text
retrieveDigitalProductsToDeleteStep → deleteDigitalProductsStep
```

Subscriber listens for `product.deleted`. Link deletion cascades the relation; the media rows cascade from the digital product. The old S3 objects are left behind for a cleanup job, which is safer than deleting files during a failed workflow.

### 7.5 Seed workflow

The seed is not a Medusa workflow. It is an idempotent script run with `medusa exec ./src/scripts/seed.ts`. It uses core workflows and module services directly. See section 10.

## 8. API routes

### 8.1 Admin routes

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/admin/digital-products` | Paginated list, includes variant/product and media. |
| `POST` | `/admin/digital-products` | Attach a digital product to an existing variant. |
| `GET` | `/admin/digital-products/:id` | Detail with media and linked variant. |
| `POST` | `/admin/digital-products/:id/media` | Upload and add/replace a media file. |
| `DELETE` | `/admin/digital-products/:id` | Soft-delete the digital product and unlink it. |
| `POST` | `/admin/digital-products/upload/:type` | Multer upload; `type` is `main` or `preview`. |

All admin routes require an authenticated admin user, which Medusa applies by default under `/admin`.

Upload route behavior:

```ts
const prefix = type === "main" ? "private/zips" : "public/previews"
const access = type === "main" ? "private" : "public"

const files = input.map((file) => ({
  filename: `${prefix}/${slugify(file.originalname)}`,
  mimeType: file.mimetype,
  content: file.buffer.toString("base64"),
  access,
}))
```

The route returns `{ files: [{ id, url }] }`. The `id` is the `fileId` stored on the media row.

### 8.2 Store routes

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/store/digital-products/:id/preview` | Publishable key | Public preview media only. Optional; the catalog already exposes samples. |
| `POST` | `/store/orders/:id/digital-downloads` | Publishable key + order ID + email | Return fresh signed download URLs. |

#### Guest download authorization

`POST /store/orders/:id/digital-downloads`

```json
{ "email": "buyer@example.com" }
```

Flow:

1. Load the order with `digital_product_order.products.medias`, `email`, `status`, `display_id`, and `created_at`.
2. If the order does not exist, return `403` with a generic message.
3. If the order is canceled, return `403`.
4. Normalize both emails (`trim().toLowerCase()`) and compare SHA-256 digests with `crypto.timingSafeEqual`.
5. If the email does not match, return `403` with the same generic message.
6. Collect `main` media only. Never return `preview` media as a purchase.
7. Call `fileModuleService.retrieveFile(fileId)` for each media and return the presigned URL.
8. Return no `fileId`, no bucket name, and no unsigned URL.

Response:

```json
{
  "order": {
    "id": "order_01...",
    "display_id": 1024,
    "email": "b***@example.com",
    "created_at": "2026-12-09T12:00:00.000Z"
  },
  "downloads": [
    {
      "media_id": "dpmed_01...",
      "digital_product_id": "dp_01...",
      "name": "Midnight Drive — Basic",
      "filename": "Midnight-Drive-Basic.zip",
      "mime_type": "application/zip",
      "url": "https://files.musiclist.localhost/musiclist/private/zips/...&X-Amz-Expires=600",
      "expires_in": 600
    }
  ]
}
```

The response masks the email. The order ID is the guest credential; the email is the second factor.

#### Rate limiting

Apply `express-rate-limit` to the download route with `skipSuccessfulRequests: true`:

- 10 failed attempts per 15 minutes per IP.
- 20 failed attempts per hour per order ID.
- Memory store in dev and single-instance production. If the backend scales horizontally, switch to the Redis store using the existing `REDIS_URL`.

The route returns the same 403 for an unknown order and a wrong email, so it does not reveal whether an order exists.

#### Confirmation-page convenience

The `/downloads` page always requires order ID + email. To avoid asking for the email again immediately after checkout, the Nuxt BFF can seal `{ orderId, email }` into a short-lived (1 hour) httpOnly `musiclist_order_access` cookie after `complete-digital`. The BFF download route accepts either that cookie (matching the order) or an explicit email. The cookie is httpOnly, SameSite=Lax, Secure in production, and never exposed to client JS.

## 9. Storefront BFF contract

The Nuxt server routes stay the public contract; they translate to Medusa.

| Storefront route | Medusa calls |
|---|---|
| `GET /api/beats` | `GET /store/products?handle/type/limit/offset/q` |
| `GET /api/beats/:id` | product by handle or `metadata.legacy_id` |
| `GET /api/drumkits` | same, filtered by product type |
| `GET /api/catalog` | combined product query |
| `POST /api/cart` | `POST /store/carts` + cart cookie |
| `GET /api/cart` | `GET /store/carts/:id` |
| `POST /api/cart/items` | `POST /store/carts/:id/line-items` |
| `PATCH /api/cart/items/:id` | `POST /store/carts/:id/line-items/:line_id` |
| `DELETE /api/cart/items/:id` | `DELETE /store/carts/:id/line-items/:line_id` |
| `DELETE /api/cart` | clear cookie |
| `POST /api/checkout` | update cart, shipping method, payment session, `complete-digital` |
| `GET /api/orders/:id` | `GET /store/orders/:id` (limited fields) |
| `POST /api/orders/:id/downloads` | custom Medusa download route |
| `GET /api/posts`, `/api/gallery` | unchanged Nuxt content mocks |

### Cart cookie

`musiclist_cart`:

- Value: Medusa cart ID.
- `httpOnly`, `SameSite=Lax`, `Secure` in production, 30-day expiry.
- Cleared after successful completion.

### Checkout sequence

1. `POST /store/carts/:id` with `email` and the minimum address Medusa requires for a shipping method.
2. `GET /store/shipping-options?cart_id=:id`; choose the digital shipping option.
3. `POST /store/carts/:id/shipping-methods`.
4. `POST /store/payment-collections` with `cart_id`.
5. `POST /store/payment-collections/:id/payment-sessions` with `provider_id: "pp_system_default"`.
6. `POST /store/carts/:id/complete-digital`.
7. On success: clear the cart cookie, seal the order access cookie, redirect to `/orders/:id`.
8. On failure: return a typed error to the checkout page; keep the cart intact.

The system payment provider supports zero-value sessions, so free beats, free drumkits, and mixed free/paid carts use the same flow. Stripe can later be added by branching on `cart.total > 0` and initializing Stripe only for nonzero carts.

## 10. Seed

Command: `pnpm --filter backend seed` → `medusa exec ./src/scripts/seed.ts`.

Idempotency key: `metadata.legacy_id` for products, fixed handles for store config, and `name`/variant for digital products.

Steps:

1. Create or update the US/USD region with `pp_system_default` and zero tax.
2. Create the `Musiclist Storefront` sales channel.
3. Create or reuse a publishable API key and link it to the sales channel. Print the token.
4. Create the stock location, shipping profile, and digital shipping option for provider `digital`.
5. Upload public covers and samples from `apps/storefront/public/storage/` into `public/`.
6. Create or update 12 beat products:
   - Type `Beat`, handle from title, `metadata.legacy_id`.
   - Global `License` option: Basic, Premium, Unlimited.
   - Three variants per beat with SKU and `metadata.license_code`.
   - Prices: paid beats use 29.99 / 49.99 / 79.99; free beats use 0 for all three.
7. Create or update 14 drumkit products:
   - Type `Drumkit`, one variant, `manage_inventory: false`.
   - Price 0 for free kits, fixture price otherwise.
8. For each variant, if no digital product is linked:
   - Generate a small valid placeholder ZIP containing a README.
   - Upload it to `private/zips/` with access `private`.
   - Create the digital product + main media and link it to the variant.
9. Publish all products to the sales channel.
10. Re-run without creating duplicate products, variants, or digital products.

The ZIP generator can use `fflate` (small, dependency-free) or `archiver`. The file needs to be a real ZIP so browser download and unzip testing works.

Seed asset mapping:

- Public cover/sample URLs replace the relative `/storage/...` paths in product images and metadata.
- Private ZIP URLs are never stored on the product. Only the file ID lives in `digital_product_media`.

## 11. Medusa Admin experience

Digital Products UI route:

- Table: name, linked product, variant, main file, status, updated.
- Filter by product or missing main file.
- "Attach digital product" drawer:
  - Product search/select.
  - Variant select.
  - Name (prefilled from product + variant).
  - Main ZIP upload (required).
  - Optional preview upload.
- Detail page:
  - Linked product/variant links.
  - Main media with filename and MIME type.
  - Replace main file (upload, update media, delete old file after success).
  - Delete digital product.

Product page widget:

- Shows the linked digital product for each variant.
- Link to the Digital Products page filtered by variant.
- Warns when a variant has no digital product.

The admin does not create products from the digital page. Product creation stays in the standard Medusa product admin, which already handles options, variants, prices, and images.

## 12. Security and reliability

- Private bucket prefix has no anonymous read.
- Signed URLs live 10 minutes and are generated per download request.
- Store download responses never expose `fileId`, bucket names, or permanent paths.
- Guest downloads require order ID + checkout email; failures are uniform.
- Download route is rate-limited by IP and order.
- Cart and order-access cookies are httpOnly, SameSite=Lax, Secure in production.
- The publishable key stays server-side in Nitro.
- Admin routes require Medusa admin auth; CORS is limited to the admin host.
- `complete-digital` is idempotent via cart lock + existing link check.
- Email delivery is asynchronous; checkout does not depend on SMTP availability.
- Old S3 objects are cleaned up by a scheduled job, not during request handling.

## 13. Verification checklist

Backend:

- `pnpm --filter backend build` passes.
- `medusa db:migrate` runs twice without error.
- Seed runs twice without duplicates.
- `GET /store/products` returns 12 beats + 14 drumkits with prices.
- `GET /store/products/:id` includes variants and prices.
- Digital Products admin page lists every linked bundle.
- Attaching a ZIP to a variant creates the link and media row.

Commerce:

- Guest cart with a paid beat + free kit produces correct totals.
- Checkout with `pp_system_default` completes for paid, free, and mixed carts.
- Order appears in Medusa Admin with the correct email and items.
- `digital_product_order` exists and is linked to the order.
- Fulfillment email appears in Mailpit.
- Confirmation page shows download buttons.

Downloads:

- Correct order ID + email returns signed URLs.
- Wrong email returns 403.
- Unknown order returns the same 403.
- Signed URL works before expiry and fails after.
- Private object URL without a signature returns 403.
- Re-requesting downloads produces fresh signed URLs.

Catalog:

- Product handles and legacy numeric IDs both resolve.
- Prices come from Medusa variants.
- Product images load from the file host over HTTPS.
- Deleting a product removes its digital product and media rows.

## 14. Implementation order

This refines the phases in `MEDUSA-PLAN.md` to respect dependencies:

1. **Phase 1 — Backend foundation**
   - Scaffold `apps/backend` from the 2.23.2 starter.
   - Add compose services (Postgres, Valkey, RustFS S3, Mailpit), Caddy `files` host, RustFS bucket init.
   - Configure Redis, S3 file module, SMTP provider.
   - Add the digital-product module, both links, and the digital fulfillment provider.
   - Generate and run migrations; create the admin user.
2. **Phase 2 — Catalog and seed**
   - Seed region, channel, key, shipping, products, variants, prices.
   - Upload public assets and private ZIPs.
   - Create digital products and links.
3. **Phase 3 — Cart and checkout**
   - BFF cart routes and cart cookie.
   - Checkout sequence.
   - `complete-digital` workflow and route.
   - Order confirmation page.
4. **Phase 4 — Fulfillment and downloads**
   - Fulfillment workflow, SMTP notification, subscriber.
   - Guest download route, rate limiting, `/downloads` page.
   - Digital Products admin UI and product widget.
5. **Phase 5 — Cleanup and docs**
   - Remove Nuxt commerce admin.
   - Update architecture, deployment, and README.
6. **Phase 6 — Production Docker and hardening**
   - Production compose, Caddy TLS, bucket policy, backups.
7. **Phase 7 — QA**
   - Full purchase/download matrix.

The original plan put the module, links, and fulfillment provider in Phase 4. That would block the Phase 2 seed, so they move into Phase 1. Downloads and email stay in Phase 4.

## 15. Open questions and risks

| Risk | Mitigation |
|---|---|
| S3 emulators ignore object ACLs | Use bucket policy by prefix and `acl: false`. Public prefix is explicitly granted; private prefix is not. |
| Presigned URL host wrong behind Docker | Sign against the public `files.` origin. Test from the browser, not just from the backend container. |
| S3 object names are ugly | Store friendly `filename` on the media row; show it in the UI. Optionally add a custom provider later that sets `Content-Disposition`. |
| SMTP provider is custom code | Keep it small, covered by a send test, and use Resend SMTP in production. SendGrid remains a fallback. |
| Guest downloads rely on order ID + email | IDs are random and unguessable; rate-limit failures; never reveal whether an order exists. |
| Free checkout behavior | The system provider accepts zero-value sessions. Use it for all carts initially; branch later if Stripe requires nonzero sessions. |
| Shipping address for digital-only carts | Start with the minimum address Medusa accepts for a shipping method. If Medusa permits no address for digital fulfillment, drop it. Verify during Phase 3. |
| Old private files accumulate | Add a scheduled cleanup job in Phase 6 that deletes unreferenced `private/` objects older than N days. |
| Multi-instance rate limiting | Move `express-rate-limit` to the Redis store when the backend runs more than one replica. |

## 16. Decisions locked by this document

- S3 provider in every environment, backed by RustFS in dev and a real S3 bucket in production.
- One bucket, `public/` and `private/` prefixes, bucket-policy access control.
- Existing variants get digital products attached; the digital admin does not create products.
- Guest downloads require order ID + checkout email, with signed URLs.
- System payment provider first; zero-value carts allowed.
- SMTP notification provider for Mailpit/Resend; no SendGrid dependency.
- Digital module, links, and fulfillment provider are built in Phase 1 so the Phase 2 seed can link assets.
