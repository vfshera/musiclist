# Nuxt migration

Target: rebuild the Laravel + Vue 2 SPA as a Nuxt 4 + Vue 3 application in
`frontend/`. The Nuxt app now renders on the server from a mock Nitro backend,
so every route is server-rendered and protected admin routes never ship data to
an unauthenticated client.

## Decisions

| Topic | Decision |
|---|---|
| Location | `frontend/` inside this repository |
| Package manager | pnpm 12.14.0 (the Laravel root stays on npm) |
| Rendering | SSR on for every route, including `/admin`, `/login`, and `/checkout` |
| Styling | Tailwind CSS v4 utilities; tokens and document defaults in `app.css` |
| Data | Mock Nitro BFF under `server/api`, backed by `shared/mocks` |
| Backend later | Laravel remains the API; Nitro handlers are the swap point |
| Vue | Vue 3.5 Composition API, `<script setup lang="ts">` everywhere |
| Nuxt | 4.7.1 |
| Auth | `nuxt-auth-utils` sealed HttpOnly cookie session; demo admin only |
| Blog editor | TipTap (`@tiptap/vue-3` + `@tiptap/starter-kit`) |
| 404 | `app/error.vue` |

## Versions

| Package | Version |
|---|---|
| `nuxt` | 4.7.1 |
| `vue` | 3.5.46 |
| `pinia` | 4.1.0 |
| `@pinia/nuxt` | 1.0.3 |
| `nuxt-auth-utils` | 0.6.2 |
| `@tiptap/vue-3` | 3.35.1 |
| `sweetalert2` | 11.x |
| Node | 24.14.1 |

## Directory layout

```
frontend/
  app/
    app.vue
    error.vue
    layouts/
      default.vue          # public shell: Navbar, Footer, MusicPlayer
      auth.vue             # login shell
      admin.vue            # admin shell: AdminSidebar, AdminNav
    middleware/
      auth.ts              # admin-only routes
      guest.ts             # signed-in admins skip /login
    pages/                 # public routes, /admin routes, and /login
    components/            # shell + shared UI
    composables/           # useCatalog, useMounted, useAudioPlayer, useToast...
    stores/                # cart and player (client-only state)
    api/                   # thin $fetch mutations and downloads
  server/
    api/                   # Nitro BFF: auth, public reads, admin CRUD, uploads
    utils/
      auth.ts              # requireAdmin()
      mock.ts              # pagination, DTOs, multipart parsing, uploads
  shared/
    site.ts                # brand, metadata, demo credentials
    types/                 # entity and envelope types
    mocks/                 # one file per entity, plus the mutable db
  public/
    fonts/                 # self-hosted Raleway
    ElaAdmin/              # old admin assets, no longer linked
    storage/               # mock media using the real /storage/... paths
  scripts/
    generate-mock-media.mjs
  .env.example
  nuxt.config.ts
  package.json
  pnpm-lock.yaml
  tsconfig.json
```

`shared/` cannot import Vue or Nitro code. Types, fixtures, and `site.ts` are
pure TypeScript. Server handlers import fixtures through `#shared/mocks`; pages
never do.

## Rendering

SSR is enabled by default. There is no `ssr: false` override and no SPA loading
template. Every route is rendered by Nitro before it reaches the browser:

- Pages read through `useFetch`, so mock data is resolved on the server and
  serialized into the payload. The first paint already contains the content.
- Relative `useFetch` URLs (`/api/...`) forward the incoming session cookie
  during SSR. Admin pages therefore see the signed-in session on the server.
- `nuxt-auth-utils` loads the cookie session before route middleware runs, so
  the `auth` and `guest` guards work during SSR and on client navigation.
- `app/error.vue` renders real 404s for missing records and unknown paths.
- Admin and login layouts add `noindex, nofollow`; public pages remain
  indexable.

Client-only code is explicitly guarded:

- `window`, `document`, `navigator`, `localStorage`, and `Audio` access lives in
  `onMounted`, event handlers, `import.meta.client` branches, or the Pinia
  player store.
- The cart is read from `localStorage` in an `app:mounted` plugin so the server
  and client render the same empty cart before hydration.
- `/checkout` waits for `useMounted()` before reading the cart, avoiding a
  hydration mismatch on a bookmarked checkout URL.

Deploy with a Node server (`node .output/server/index.mjs`) or an edge target
that supports cookies. `nuxt generate` is not supported because session
handling requires a running server.

## Styling

The app is styled with Tailwind CSS v4. See `docs/STYLING.md` for the policy
and conventions.

- `app/assets/css/app.css` is the only global stylesheet. It loads Tailwind
  theme, Preflight, and utilities in explicit cascade layers, then defines
  project tokens, local Raleway `@font-face` rules, and document defaults in
  `@layer base`.
- `nuxt.config.ts` loads `app.css` through the `css` option and Google Fonts
  through `app.head.link`.
- There is no compiled legacy stylesheet, no `legacy` cascade layer, and no
  `tw:` prefix.
- Both the public shell and the admin shell use Tailwind utilities; ElaAdmin
  CSS is no longer linked.

Keep component `<style scoped>` blocks only for the exceptions listed in
`docs/STYLING.md`. Convert `::v-deep` / `/deep/` to `:deep()`.

Do not install jQuery or Bootstrap JS. Modals, dropdowns, and the mobile navbar
are controlled by Vue state. Brand rules use the `site-*` class names
(`#site-app`, `.site-name`, `.site-brand`).

Mock media lives under `frontend/public/storage/...` and uses the same URL shape
as Laravel's `asset('/storage/...')` output:

```
/storage/site-img/logo.svg
/storage/site-img/adminlogo.svg
/storage/site-img/artist.svg
/storage/beats/covers/beat-01.svg
/storage/beats/samples/beat-01.wav
/storage/drumkits/covers/kit-01.svg
/storage/drumkits/samples/kit-01.wav
/storage/blogs/blog-01.svg
/storage/gallery/GALLERY_01.SVG
```

## Auth

`nuxt-auth-utils` stores the session in a sealed, HttpOnly cookie. The session
payload is the public `User` object (`id`, `name`, `email`, `access`).

Demo account:

```
admin@musiclist.test
password123
```

Rules:

- `server/api/auth/login.post.ts` accepts only the demo email and password.
  Every other combination returns `401 Invalid credentials.`
- The demo admin is `shared/mocks/users.ts` id 1, name `Admin`, `access: "0"`.
- `server/utils/auth.ts` exports `requireAdmin(event)`, which calls
  `requireUserSession` and rejects non-admins with `403`. Every
  `/api/admin/**` handler calls it before reading or mutating data.
- `app/middleware/auth.ts` redirects signed-out visitors to
  `/login?redirect=...`; `app/middleware/guest.ts` redirects a signed-in admin
  away from `/login` to `/admin`.
- `AdminSidebar` logs out with `useUserSession().clear()`, which deletes the
  session cookie through `nuxt-auth-utils`, then navigates to `/login`.
- The login page posts with `$fetch` (a mutation), refreshes the session with
  `useUserSession().fetch()`, and only accepts same-origin redirect paths.

`NUXT_APP_SECRET` must be at least 32 characters and must be stable across
restarts. The dev server generates a temporary secret when it is absent; a
production build or preview needs the variable set. See `.env.example`.

## Data layer

```
shared/mocks  ->  server/api (Nitro BFF)  ->  useFetch  ->  pages/components
                            ^
                app/api (thin $fetch wrappers for mutations/downloads)
```

Reads and writes follow separate paths:

- **Reads** use `useFetch` with a relative `/api/...` URL. The server resolves
  the request against the Nitro BFF, forwards cookies during SSR, and returns
  plain JSON. No page imports fixtures or a repository.
- **Mutations** use `$fetch` through the thin wrappers in `app/api/*`:
  create/update/delete, price updates, contact, newsletter, and donate. Login
  and logout call `/api/auth/*` directly.
- **Downloads** use `$fetch` with `responseType: "blob"`.

Public endpoints strip admin-only fields:

- `Beat` omits `basic`, `premium`, and `unlimited`.
- `Drumkit` omits `drumlink`.
- `Blog` omits `type`.

Admin endpoints return the full record. The mock database is module-level and
shared by every request; edits persist until the server restarts. Uploaded
files are inlined as data URLs so the mock works without disk writes.

`useCatalog()` wraps `useFetch("/api/catalog", { key: "catalog" })` and exposes
`prices`, `basicPrice`, `priceFor()`, and `savePrice()`. `useFetch`
de-duplicates the request and transfers the result from SSR. The old catalog
Pinia store is gone.

See `TYPES.md`, `FIXTURES.md`, and `NUXT-ROUTES.md`.

## Vue 2 to Vue 3 mapping

| Vue 2 | Vue 3 |
|---|---|
| Options API `data` / `methods` / `computed` | `<script setup lang="ts">` with `ref` / `computed` / functions |
| `this.$route` / `this.$router` | `useRoute()` / `useRouter()` / `navigateTo()` |
| `this.$store` | `useXStore()` + `storeToRefs()` |
| `beforeDestroy` / `destroyed` | `onBeforeUnmount` / `onUnmounted` |
| `mounted` | `onMounted` |
| `v-model` on components (`value` / `input`) | `defineModel()` or `modelValue` / `update:modelValue` |
| `.native` modifier | `emits` declaration |
| Filters | computed properties or functions |
| `Vue.set` / `Vue.delete` | direct assignment |
| Event bus (`window.Fire`) | Pinia action or a typed `mitt` bus |
| `$seohelpers.setSEO()` | `useSeoMeta()` |
| `vue-clipboards` | `useClipboard()` |
| `vue2-editor` | TipTap |
| jQuery modals | `BaseModal` with `Teleport` |
| `::v-deep` / `/deep/` | `:deep()` |
| `v-if` + `v-for` on one element | split into wrapper / template |

Rules:

- No Options API, no `this`, no Vuex.
- Props are typed with `defineProps<...>()`; events with `defineEmits<...>()`.
- Prefer `shallowRef` for audio and other large non-deeply-reactive objects.
- Do not use reactive props destructure.
- `v-if` has priority over `v-for` in Vue 3; do not combine them.
- Use `useFetch` for data the page renders; do not start reads in `onMounted`.

## Phases

### Phase 1 — Docs and scaffold

- Five docs, `opencode.json`, `frontend/` package, Nuxt config, TypeScript
  strict, Pinia, ESLint.
- Copied CSS, fonts, ElaAdmin, and generated logos.
- Acceptance: `pnpm dev` renders a styled shell; `pnpm typecheck` passes.

### Phase 2 — Types and fixtures

- All entity types, `Paginated<T>`, form payloads.
- One mock file per entity, deterministic timestamps and IDs.
- Mock media generated under `public/storage`.
- Acceptance: fixtures typecheck and every list has enough rows to paginate.

### Phase 3 — Nitro BFF

- Auth, public reads, public writes, admin CRUD, catalog, and downloads under
  `server/api`.
- Public DTOs strip admin-only fields; every admin handler is guarded by
  `requireAdmin`.
- Mock mutations update the in-memory database.
- Acceptance: every screen can read and mutate through `/api`.

### Phase 4 — Shell and public pages

- `default` layout: Navbar, Footer, MusicPlayer.
- Shared: `BaseModal`, `useToast`, `useClipboard`, `useSeo`, `Share`,
  `SimplePlayer`.
- Public pages: Home, Tracks, Soundkits, Drumkit detail, Blog posts, Blog post,
  Donate, Info, Checkout, Terms, Cancel newsletter, 404.
- Acceptance: every public URL renders from server data at 1440 / 1024 / 800 /
  760 / 523 px.

### Phase 5 — Auth and admin

- `auth` layout, `/login`, `auth` middleware, cookie session.
- `admin` layout: AdminSidebar, AdminNav.
- Admin pages under `/admin`: Dashboard, Beats, Beat, Drumkits, Drumkit, Blogs,
  Blog, Gallery.
- Acceptance: login as admin, visit every admin URL, create/update/delete
  against the mock BFF, logout.

### Phase 6 — Interaction pass

- Cart persistence, player controls, modals, toasts, upload previews, search,
  pagination, form validation.
- Acceptance: no console errors; all buttons have a visible result.

### Phase 7 — SSR

- Encode fixtures as JSON-safe data and read them through `useFetch`.
- Replace the mock auth store with `nuxt-auth-utils`.
- Guard browser APIs and defer cart hydration.
- Add `noindex` to admin and auth layouts; return real 404s for missing records.
- Acceptance: `curl` shows rendered mock content on the home, list, detail, and
  admin pages; the admin routes redirect without a session cookie.

### Phase 8 — Parity and handoff

- Visual check at the five breakpoints.
- `pnpm typecheck`, `pnpm lint`, and `pnpm build`.
- Document the Laravel swap points.

## Known bugs to fix during the port

These exist in the Vue 2 app and must not be carried over:

- `Beat.vue` update sends `image`; `BeatController@update` validates `cover`.
- `Beat.vue` edit form expects `basic`, `premium`, `unlimited`, but
  `BeatsResource` does not return them.
- `Beat.vue` uses `beat.isFree`; the resource field is `isPaid`.
- `Blog.vue` update omits `type`; `BlogController@update` requires it.
- `Drumkit.vue` update uses `this.price` instead of `editedDrumkit.price`.
- `Drumkit.vue` edit form expects `drumlink`, but `DrumkitsResource` does not
  return it.
- `Drumkit.vue` calls `setReadDrumkit`, which does not exist.
- `FrontBeats.vue` mobile view uses `track.license`, which is not in the
  resource.
- `FrontBeats.vue` reads `getBasicPrice.amount` before prices load.
- `Share.vue` uses `this.content` in the Facebook URL; the prop is `summary`.
- `setKits` in the old Vuex store writes to `state.beats`.

## Backend swap

The Nitro layer is the single swap point. Pages, `useFetch` keys, and response
shapes stay the same.

1. Replace the fixture reads inside `server/api/**` with calls to Laravel
   (server-to-server, forwarding the session cookie).
2. Keep `requireAdmin` in front of every `/api/admin/**` handler; the Laravel
   side must enforce the same rule.
3. Keep the public DTO mappers so admin-only fields never leak from the public
   endpoints.
4. Replace the mock login handler with Laravel session or token exchange, then
   set the same `user` shape in the `nuxt-auth-utils` session.
5. Replace multipart/data-URL mock uploads with real file storage.
6. Extend the Laravel resources with the admin-only fields listed in `TYPES.md`
   (`basic`, `premium`, `unlimited`, `drumlink`, and `type` for blog updates).

## Deployment

```bash
pnpm install
pnpm build
NUXT_APP_SECRET="<32+ random characters>" node .output/server/index.mjs
```

- Set `NUXT_APP_SECRET` in the hosting environment, not in the repository.
- The app needs a Node or edge runtime; static hosting cannot run the BFF or set
  the session cookie.
- Mock data lives in memory and resets when the process restarts.
