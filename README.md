# musiclist

A music producer website and beat marketplace.

## Monorepo

| Path | Purpose |
|---|---|
| `apps/storefront` | Nuxt 4 storefront and content admin |
| `apps/backend` | Medusa v2 commerce backend (Phase 1) |
| `packages/catalog` | Shared catalog types and fixtures |
| `docs/` | Architecture, migration, and deployment docs |

## Prerequisites

- Node.js `>=22.22.0`
- pnpm `12.14.0`
- Docker Desktop for PostgreSQL, Valkey, MinIO, and Mailpit
- Caddy managed by `startCaddyGlobal`

## Setup

```bash
pnpm install
cp apps/storefront/.env.example apps/storefront/.env
pnpm dev
```

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the Nuxt storefront |
| `pnpm dev:storefront` | Start the Nuxt storefront |
| `pnpm build` | Build the storefront |
| `pnpm lint` | Lint the storefront |
| `pnpm lint:fix` | Lint and fix the storefront |
| `pnpm typecheck` | Typecheck the catalog and storefront |
| `pnpm mock:media` | Generate missing mock media |
| `pnpm mock:media:force` | Regenerate all mock media |

## Local URLs

| URL | Service |
|---|---|
| `https://musiclist.localhost` | Nuxt storefront |
| `https://admin.musiclist.localhost/app` | Medusa Admin (Phase 1) |
| `https://api.musiclist.localhost` | Medusa Store API (Phase 1) |

The project `Caddyfile` is discovered automatically by `startCaddyGlobal`; no hosts-file edits are needed.

> If Caddy fails to bind its admin endpoint on port `2019`, Windows has reserved that port. Set `$env:CADDY_ADMIN = "localhost:2050"` before running `startCaddyGlobal`.

See `docs/MEDUSA-PLAN.md` for the full migration plan.
