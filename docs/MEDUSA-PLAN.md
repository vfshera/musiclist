# Medusa Migration Plan

Status: in progress — Phases 0–3 complete; Phase 4 next
Last updated: 2026-12-12
Branch: `dev` (all migration work; `main` stays stable)

## 1. Objective

Turn the Nuxt 4 musiclist app into a Medusa-backed storefront.

- Medusa owns products, prices, carts, checkout, orders, payments, and digital fulfillment.
- Nuxt remains the public storefront and keeps its SSR behavior.
- Medusa Admin manages beats, drumkits, prices, and orders.
- The Nuxt admin keeps only blog and gallery content.
- Docker provides a production-ready deployment.
- Caddy provides clean hostnames with no ports in the browser.

## 2. Current state

- Nuxt 4 app lives at the repository root with SSR enabled.
- The Nitro BFF in `server/api/` serves mock data for beats, drumkits, blogs, gallery, auth, uploads, and downloads.
- Fixtures: 12 beats, 14 drumkits, 12 blogs, 12 gallery images, 6 categories, 3 global license prices.
- Cart is a Medusa-backed guest cart stored server-side with the cart ID in an httpOnly cookie.
- Checkout is guest email checkout through Medusa, including $0 free-kit orders.
- Authentication and downloads are mocks.
- Phase 0 is merged to `main` at `769e53d`; `main` stays stable.
- The `dev` branch carries the Medusa migration and the approved design in `docs/MEDUSA-BACKEND.md`.
- Caddy is managed by `C:\caddy-global`, which scans `D:/dev/**/Caddyfile` and imports every project config. The `startCaddyGlobal` alias runs the scan and starts Caddy with `--watch`.

## 3. Target architecture

```text
Browser
  │
  ├─ https://musiclist.localhost ───────► Nuxt storefront :3000
  │                                          │ server-side Medusa SDK
  │                                          ▼
  ├─ https://api.musiclist.localhost ────► Medusa :9000 (Store API, static)
  ├─ https://admin.musiclist.localhost ──► Medusa Admin :9000/app
  └─ https://files.musiclist.localhost ──► RustFS S3 :9200 (public assets, signed downloads)
```

- The browser never receives the Medusa publishable key or backend URL.
- All Medusa calls from Nuxt go through Nitro server routes.
- Caddy runs on the host and proxies to published ports.
- In production, Caddy uses real domains and automatic public TLS.

## 4. Repository layout

```text
musiclist/
├── apps/
│   ├── storefront/          # Nuxt 4
│   └── backend/             # Medusa v2.23.x
├── packages/
│   └── catalog/             # shared types + fixtures for storefront and seed
├── docs/
│   ├── ARCHITECTURE.md
│   ├── MEDUSA.md
│   ├── MEDUSA-PLAN.md
│   └── DEPLOYMENT.md
├── deploy/
│   ├── Caddyfile.prod
│   └── ...
├── Caddyfile                # dev hosts, picked up by startCaddyGlobal
├── Dockerfile               # multi-stage: backend + storefront
├── docker-compose.yml       # dev infrastructure
├── docker-compose.prod.yml  # full production stack
├── package.json
└── pnpm-workspace.yaml
```

## 5. Locked decisions

| Area | Decision |
|---|---|
| Medusa | v2.23.x, target 2.23.2; Node 24.14.1 satisfies `>=22.22` |
| Workspace | pnpm workspaces; root scripts run both apps |
| Database | PostgreSQL 17 |
| Cache/events | Valkey 8, Redis-compatible |
| Files | S3 provider in every environment: RustFS in dev, real S3 in production; one bucket with `public/` and `private/` prefixes |
| Email | Custom SMTP notification provider: Mailpit in dev, Resend SMTP in production |
| Payments | `pp_system_default` first; Stripe later |
| Checkout | Guest only; email required |
| Cart | Medusa cart; ID in an httpOnly cookie |
| Beats | Product with a `License` option and 3 variants |
| Drumkits | Product with one variant; free kits at $0 |
| URLs | Legacy numeric IDs and handles both resolve |
| Digital delivery | Custom module, signed private URLs, order-linked |
| Guest downloads | Order ID + email verification |
| Admin | Medusa Admin for commerce; Nuxt admin for blog/gallery |
| CMS | Deferred |
| Caddy | `.localhost` hosts in dev; real domains in production |

## 6. Data model

### Beat

- Product type: `Beat`.
- `metadata.legacy_id`: numeric fixture ID.
- `handle`: slug.
- `thumbnail`, `images`, and a sample audio URL in `metadata`.
- Global option `License` with values `Basic`, `Premium`, `Unlimited`.
- Three variants:
  - `BSC` — Basic
  - `PRE` — Premium
  - `UNL` — Unlimited
- Each variant has its own USD price and SKU.
- Each variant links to a digital product containing the private ZIP.

### Drumkit

- Product type: `Drumkit`.
- `metadata.legacy_id`: numeric fixture ID.
- `handle`, `thumbnail`, description.
- One variant.
- Price can be `0` for free kits.
- The variant links to one digital product containing the private ZIP.

### Digital product module

Following Medusa's digital-product recipe:

- `digital_product`: id, name.
- `digital_product_media`: id, digital product ID, file ID, filename, MIME type, type.
- Link: digital product ↔ product variant.
- Link: digital product order ↔ order.
- One S3-compatible bucket with two prefixes: `public/` for covers, samples, and previews; `private/` for purchased ZIPs.
- Anonymous read is allowed only on `public/*`; `private/*` requires short-lived signed URLs.

### Order and downloads

- Completing a cart creates the order and the digital product order records.
- The order ID is the guest credential for the confirmation page.
- Download lookup requires the order ID and the email used at checkout.
- Download responses contain short-lived signed URLs, never permanent private paths.

## 7. API contracts

### Storefront BFF

```text
GET    /api/beats
GET    /api/beats/:id
GET    /api/drumkits
GET    /api/drumkits/:id
GET    /api/catalog

GET    /api/cart
POST   /api/cart/items
PATCH  /api/cart/items/:id
DELETE /api/cart/items/:id
POST   /api/cart/license
DELETE /api/cart

POST   /api/checkout
GET    /api/orders/:id
POST   /api/orders/:id/downloads

GET    /api/posts
GET    /api/posts/:slug
GET    /api/gallery
```

### Medusa routes used

```text
GET    /store/products
GET    /store/products/:id
GET    /store/product-variants
POST   /store/carts
GET    /store/carts/:id
POST   /store/carts/:id/line-items
POST   /store/carts/:id/line-items/:line_id
DELETE /store/carts/:id/line-items/:line_id
POST   /store/carts/:id
GET    /store/shipping-options
POST   /store/carts/:id/shipping-methods
POST   /store/payment-collections
POST   /store/payment-collections/:id/payment-sessions
POST   /store/carts/:id/complete
POST   /store/carts/:id/complete-digital
GET    /store/orders/:id
POST   /store/orders/:id/digital-downloads
```

## 8. Infrastructure and environment

### Dev compose services

| Service | Image | Host ports |
|---|---|---|
| PostgreSQL | `postgres:17-alpine` | `5633` (5432 and 5433 are reserved on this machine) |
| Valkey | `valkey/valkey:8-alpine` | `6379` |
| RustFS S3 | `rustfs/rustfs` | `9200` API, `9201` console |
| Mailpit | `axllent/mailpit` | `2525` SMTP, `8025` UI |

RustFS is the dev S3 emulator because MinIO no longer publishes free container images and current LocalStack images require an auth token. A one-off `rustfs-init` service uses the AWS CLI and `deploy/s3-bucket-policy.json` to create the `musiclist` bucket and grant anonymous read on `public/` only.

### Medusa environment

```dotenv
DATABASE_URL=postgres://medusa:medusa@localhost:5633/medusa
JWT_SECRET=replace-me
COOKIE_SECRET=replace-me
PORT=9000

STORE_CORS=https://musiclist.localhost
ADMIN_CORS=https://admin.musiclist.localhost
AUTH_CORS=https://musiclist.localhost,https://admin.musiclist.localhost

REDIS_URL=redis://localhost:6379

S3_ENDPOINT=https://files.musiclist.localhost
S3_FILE_URL=https://files.musiclist.localhost/musiclist
S3_BUCKET=musiclist
S3_ACCESS_KEY_ID=replace-me
S3_SECRET_ACCESS_KEY=replace-me
S3_REGION=us-east-1
S3_FORCE_PATH_STYLE=true

SMTP_HOST=localhost
SMTP_PORT=2525
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=Musiclist <orders@musiclist.localhost>
```

### Nuxt environment

```dotenv
NUXT_MEDUSA_URL=http://localhost:9000
NUXT_MEDUSA_PUBLISHABLE_KEY=pk_replace-me
NUXT_PUBLIC_SITE_URL=https://musiclist.localhost
```

### Caddyfile

```caddyfile
musiclist.localhost {
	reverse_proxy localhost:3000
	log {
		output stderr
		format console
		level DEBUG
	}
}

admin.musiclist.localhost {
	reverse_proxy localhost:9000
	log {
		output stderr
		format console
		level DEBUG
	}
}

api.musiclist.localhost {
	reverse_proxy localhost:9000
	log {
		output stderr
		format console
		level DEBUG
	}
}

files.musiclist.localhost {
	reverse_proxy localhost:9200
	log {
		output stderr
		format console
		level DEBUG
	}
}
```

`startCaddyGlobal` discovers this file automatically. No hosts-file edits are needed.

### Production compose

- `postgres`, `valkey`, `backend`, `storefront`, plus a real S3-compatible bucket (external or a managed provider).
- A one-off bucket-policy job applies `deploy/s3-bucket-policy.json`.
- Named volumes for Postgres.
- Health checks and restart policies.
- Migrations run as a one-off service before the backend starts.
- Mailpit is replaced by Resend SMTP.
- `deploy/Caddyfile.prod` proxies `musiclist.com`, `admin.musiclist.com`, `api.musiclist.com`, and `files.musiclist.com` with automatic TLS.

## 9. Phases

### Phase 0 — Monorepo and Caddy baseline

- Move the Nuxt app into `apps/storefront`:
  - `app/`, `server/`, `shared/`, `public/`, `scripts/`
  - `nuxt.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.env.example`
- Convert the root `package.json` into a workspace root with scripts:
  - `dev`, `dev:storefront`, `dev:backend`
  - `db:up`, `db:migrate`, `seed`
  - `build`, `lint`, `typecheck`
- Update `pnpm-workspace.yaml` with `packages: ["apps/*", "packages/*"]`.
- Extract shared catalog types and fixtures into `packages/catalog`.
- Add the project `Caddyfile`.
- Update `.gitignore`, docs paths, and the README.
- Verify the storefront still builds and runs from its new location.

Acceptance:

- `https://musiclist.localhost` serves the storefront.
- `pnpm --filter storefront build` passes.
- The workspace installs cleanly.

### Phase 1 — Medusa backend and infrastructure

Status: complete (2026-12-11). Verified against local Postgres, Valkey, RustFS, Mailpit, and Caddy; migrations are repeatable and public/private S3 access is enforced by bucket policy.

- Scaffold Medusa v2.23.x into `apps/backend`; discard any generated storefront.
- Add the dev compose services, including the `rustfs-init` bucket/prefix job.
- Configure `apps/backend/.env` and `medusa-config.ts`.
- Configure Redis modules for every environment:
  - caching
  - event bus
  - workflow engine
  - locking
- Configure the file module with the S3 provider:
  - RustFS in dev
  - real S3 in production
  - one bucket, `public/` and `private/` prefixes
- Add `src/modules/digital-product/` with models, service, and types.
- Add `src/modules/digital-product-fulfillment/` with the digital fulfillment provider.
- Add links for digital product ↔ variant and digital product order ↔ order.
- Add the attach-digital-product workflow for existing variants.
- Add the SMTP notification provider.
- Add the `files.musiclist.localhost` Caddy host.
- Run migrations.
- Create the Medusa admin user.
- Verify the Admin and Store API.

Acceptance:

- `https://admin.musiclist.localhost/app` loads.
- `GET https://api.musiclist.localhost/store/products` responds with a publishable key.
- Public files load from `https://files.musiclist.localhost/musiclist/public/...`.
- Migrations are repeatable.

### Phase 2 — Catalog, seed, and storefront reads

Status: complete (2026-12-11). The seed is idempotent; public pages read Medusa handles and variant prices, and legacy numeric URLs still resolve.

- Create product types `Beat` and `Drumkit`.
- Create the global `License` option and its three values.
- Write an idempotent seed script:
  - region US/USD with zero tax
  - sales channel and publishable API key
  - stock location, shipping profile, and digital shipping option
  - 12 beats × 3 variants
  - 14 drumkits
  - public covers and samples uploaded to `public/`
  - private placeholder ZIPs uploaded to `private/`
  - digital products attached to variants
  - publish all products
- Add `server/utils/medusa.ts` with the JS SDK.
- Rewrite public BFF routes:
  - `/api/beats`, `/api/beats/:id`
  - `/api/drumkits`, `/api/drumkits/:id`
  - `/api/catalog`
- Support `limit`, `offset`, `q`, `type_id`, `region_id`, and calculated prices.
- Extend public types with `handle`, `productId`, `variantId`, and per-license amounts.
- Update pages to use handles for new links while still resolving legacy numeric IDs.
- Use Medusa variant prices on detail and checkout screens.
- Keep the terms page on representative catalog prices.

Acceptance:

- Catalog matches the fixtures.
- Prices match Medusa variants.
- Search, pagination, images, samples, and the player work.
- Legacy `/beats/1` and new `/beats/midnight-drive` both resolve.

### Phase 3 — Cart and checkout

- Add the cart BFF routes.
- Store the cart ID in an httpOnly `musiclist_cart` cookie for 30 days.
- Replace the localStorage cart store with async Medusa-backed actions.
- Keep the existing cart UI and totals, now sourced from Medusa.
- Add the email field to checkout.
- Add the `complete-digital` workflow and `POST /store/carts/:id/complete-digital` route.
- Implement the server checkout flow:
  1. Update cart email and country.
  2. Add the digital shipping option.
  3. Initiate `pp_system_default`.
  4. Call `POST /store/carts/:id/complete-digital`.
  5. Clear the cart cookie and redirect to `/orders/:id`.
- Add the order confirmation page.
- Implement free kits as $0 orders through the same flow.
- If Medusa rejects $0 completion, add a dedicated claim route.

Acceptance:

- Mixed beat + drumkit totals are correct.
- Guest checkout creates an order visible in Medusa Admin.
- Confirmation works without an account.
- Free kits can be claimed.

### Phase 4 — Digital fulfillment and secure downloads

- Add workflows:
  - fulfill digital order
  - delete product digital products
- Add the SMTP delivery notification and subscriber.
- Add API routes:
  - `GET /store/digital-products/:id/preview`
  - `POST /store/orders/:id/digital-downloads`
  - admin digital-product routes and upload route
- Verify the order email before returning downloads.
- Return short-lived signed URLs.
- Add the Admin UI route for Digital Products.
- Add storefront routes:
  - `/api/orders/:id`
  - `/api/orders/:id/downloads`
- Add the confirmation page download buttons.
- Add the `/downloads` lookup page for order ID + email.
- Rate-limit download lookups.

Acceptance:

- Paid and free purchases download correctly.
- A wrong email returns 403.
- Signed URLs expire.
- Private files are never exposed directly.

### Phase 5 — Admin cleanup and docs

- Remove Nuxt commerce admin pages and APIs:
  - beats
  - drumkits
  - prices
  - commerce dashboard cards
- Keep Nuxt admin for blog and gallery.
- Add a "Commerce Admin" link to Medusa Admin.
- Update docs:
  - `README.md`: setup, scripts, URLs
  - `docs/ARCHITECTURE.md`: data flow and contracts
  - `docs/MEDUSA.md`: catalog model, seed, digital products
  - `docs/DEPLOYMENT.md`: Docker, Caddy, env, backups

Acceptance:

- Nuxt admin only handles content.
- Docs match the implementation.

### Phase 6 — Production Docker and hardening

- Add a root multi-stage `Dockerfile` with `backend` and `storefront` targets.
- Use Node 24 slim and pnpm via corepack.
- Add `docker-compose.prod.yml`:
  - Postgres, Valkey, backend, storefront
  - health checks, restart policies, named volumes
  - migrations as a one-off service
  - no Mailpit
- Create one S3 bucket with two prefixes:
  - `public/` for covers and samples
  - `private/` for ZIPs
- Apply `deploy/s3-bucket-policy.json` and configure signed URLs.
- Add `deploy/Caddyfile.prod` with real domains, automatic TLS, HSTS, and security headers.
- Add backup instructions:
  - `pg_dump` schedule
  - S3 versioning or provider snapshot
- Keep secrets in `.env`; document every variable in `.env.example`.

Acceptance:

- `docker compose -f docker-compose.prod.yml up --build` serves a working store.
- Data survives restarts.
- Caddy serves valid TLS for all three hostnames.
- A purchase and download work end to end in the production stack.

### Phase 7 — QA

- Storefront builds, lints, and typechecks.
- Backend builds, migrations run, seed is repeatable.
- List, search, pagination, detail, and player.
- Per-variant license prices match Medusa.
- Add beat license, swap license, add kit, remove items, mixed totals.
- Guest checkout completes and appears in Medusa Admin.
- Confirmation and downloads work for paid and free items.
- Unauthorized download lookup is rejected.
- Editing a product or price in Medusa Admin reflects in the storefront.
- Nuxt blog/gallery admin still works.
- Production compose and Caddy work end to end.

## 10. Verification commands

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm build

pnpm db:up
pnpm db:migrate
pnpm seed

pnpm dev
```

Production:

```bash
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml ps
```

## 11. Definition of done

- Nuxt storefront on `https://musiclist.localhost`.
- Medusa Admin on `https://admin.musiclist.localhost/app`.
- Store API on `https://api.musiclist.localhost`.
- Full guest purchase flow: cart → checkout → order → secure download.
- Free kit claim flow.
- Commerce admin split correctly.
- Production Docker stack with Postgres, Valkey, S3 storage, email, and Caddy TLS.
- Docs cover setup, deployment, and operations.

## 12. Out of scope

- CMS for blog and gallery. The Nuxt admin remains mock-backed for now.
- Stripe. The system payment provider is the first implementation.
- Customer accounts and order history.
- Tax calculation beyond zero-rated digital goods.
- Real newsletter, contact, and donation integrations.
- Persistent blog/gallery storage.
- Automated CI and full test suites. These can be added after the commerce flow is stable.

## 13. Risks and tradeoffs

- Guest download security relies on the unguessable order ID plus email verification.
- $0 checkout behavior needs verification; the claim route is the fallback.
- The digital product module is custom code and must be covered by tests.
- Private file storage requires S3-compatible storage in every environment; RustFS covers development and a real S3 bucket covers production.
- Email delivery needs an external provider in production.
- Blog and gallery content resets when the Nitro process restarts.
- Two admin surfaces: Medusa Admin and the Nuxt content admin.
- Medusa upgrades may require changes to the custom digital product module.

## 14. Next step

Phase 0 is complete and the design in `docs/MEDUSA-BACKEND.md` is approved. Work continues on `dev` and is pushed to `origin/dev`.

Start Phase 1:

1. Scaffold `apps/backend` from the Medusa 2.23.2 starter.
2. Add the dev compose services, `rustfs-init`, and the `files` Caddy host.
3. Add the digital-product module, links, fulfillment provider, and SMTP provider.
4. Configure Redis, S3 (RustFS in dev), and migrations.
5. Create the admin user and verify the Admin and Store API.
