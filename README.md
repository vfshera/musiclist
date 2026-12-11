# musiclist

A music producer website and beat marketplace.

## Monorepo

| Path | Purpose |
|---|---|
| `apps/storefront` | Nuxt 4 storefront and content admin |
| `apps/backend` | Medusa v2 commerce backend |
| `packages/catalog` | Shared catalog types and fixtures |
| `docs/` | Architecture, migration, and deployment docs |

## Prerequisites

- Node.js `>=22.22.0`
- pnpm `12.14.0`
- Docker Desktop for PostgreSQL, Valkey, RustFS, and Mailpit
- Caddy (a global instance, or `caddy start --config Caddyfile`)

## Setup

```bash
pnpm install
cp apps/storefront/.env.example apps/storefront/.env
cp apps/backend/.env.example apps/backend/.env   # fill in secrets
pnpm db:up
pnpm db:migrate
pnpm dev
```

If Windows has reserved port 3000 (check `netsh interface ipv4 show excludedportrange protocol=tcp`), Nuxt picks the next free port. Start Caddy with the same port so `musiclist.localhost` still reaches the storefront:

```powershell
$env:STOREFRONT_PORT = "3050"
caddy start --config Caddyfile
```

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the storefront and Medusa together |
| `pnpm dev:storefront` | Start the Nuxt storefront |
| `pnpm dev:backend` | Start Medusa in watch mode (`:9400`) |
| `pnpm build` | Build both apps |
| `pnpm lint` | Lint the storefront |
| `pnpm lint:fix` | Lint and fix the storefront |
| `pnpm typecheck` | Typecheck the catalog and storefront |
| `pnpm db:up` | Start Postgres, Valkey, RustFS, and Mailpit |
| `pnpm db:down` | Stop the dev services |
| `pnpm db:generate` | Generate a module migration |
| `pnpm db:migrate` | Run Medusa migrations and scripts |
| `pnpm admin:user` | Create a Medusa admin user |
| `pnpm seed` | Seed the Medusa catalog and digital products |
| `pnpm mock:media` | Generate missing mock media |
| `pnpm mock:media:force` | Regenerate all mock media |

## Local URLs

| URL | Service |
|---|---|
| `https://musiclist.localhost` | Nuxt storefront |
| `https://admin.musiclist.localhost/app` | Medusa Admin |
| `https://api.musiclist.localhost` | Medusa Store API |
| `https://files.musiclist.localhost` | RustFS public assets and signed downloads |
| `http://localhost:8025` | Mailpit inbox |
| `http://localhost:9201` | RustFS console |

The project `Caddyfile` is discovered automatically by `startCaddyGlobal`; no hosts-file edits are needed.

> If Caddy fails to bind its admin endpoint on port `2019`, Windows has reserved that port. Set `$env:CADDY_ADMIN = "localhost:2050"` before running `startCaddyGlobal`.

See `docs/MEDUSA-PLAN.md` for the full migration plan.
