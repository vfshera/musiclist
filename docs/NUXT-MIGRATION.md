# Nuxt migration

Target: rebuild the current Laravel + Vue 2 SPA as a Nuxt 4 + Vue 3 application in
`frontend/`, with every screen rendered from typed fixtures before any real API
call is made.

## Decisions

| Topic | Decision |
|---|---|
| Location | `frontend/` inside this repository |
| Package manager | pnpm 12.14.0 (the Laravel root stays on npm) |
| Rendering | `ssr: false` (SPA). SSR is documented as a later phase. |
| Styling | Keep the existing compiled CSS and ElaAdmin theme |
| Data | Complete mock layer, switched by `NUXT_PUBLIC_USE_MOCKS` |
| Backend later | Laravel remains the API |
| Vue | Vue 3.5 Composition API, `<script setup lang="ts">` everywhere |
| Nuxt | 4.7.1 |
| Auth | Mock localStorage session, `/login` page and `auth` layout |
| Blog editor | TipTap (`@tiptap/vue-3` + `@tiptap/starter-kit`) |
| 404 | `app/error.vue` |

## Versions

| Package | Version |
|---|---|
| `nuxt` | 4.7.1 |
| `vue` | 3.5.46 |
| `pinia` | 4.1.0 |
| `@pinia/nuxt` | 1.0.3 |
| `@tiptap/vue-3` | 3.35.1 |
| `sweetalert2` | 11.x |
| Node | 24.14.1 |

## Directory layout

```
frontend/
  app/
    app.vue
    error.vue
    spa-loading-template.html
    layouts/
      default.vue          # public shell: Navbar, Footer, MusicPlayer
      auth.vue             # login shell
      admin.vue            # admin shell: AdminSidebar, AdminNav
    middleware/
      auth.ts
    pages/                 # public routes, /admin routes, and /login
    components/            # shell + shared UI
    composables/           # useAudioPlayer, useClipboard, useToast, useSeo
    stores/                # auth, cart, player, catalog, content
    api/                   # repositories and the mock/real switch
  shared/
    types/                 # entity and envelope types
    mocks/                 # one file per entity
    utils/                 # paginate, delay, format
  public/
    css/                   # copied compiled app.css
    fonts/
    ElaAdmin/
    storage/               # mock media using the real /storage/... paths
  scripts/
    generate-mock-media.mjs
  nuxt.config.ts
  package.json
  pnpm-lock.yaml
  tsconfig.json
```

`shared/` cannot import Vue or Nitro code. Types and fixtures are pure
TypeScript. Repositories live in `app/api/` because they use `$fetch` and runtime
config.

## Rendering

`ssr: false` is set in `nuxt.config.ts`. The initial shell is rendered by
`app/spa-loading-template.html` until Nuxt mounts.

Why SPA first:

- The current app is a Vue SPA and uses `localStorage`, `window`, and a
  module-level `Audio` object.
- It keeps the UI-first phase small: no cookie auth, no hydration guards, static
  hosting.
- Types, fixtures, routes, and components are written so SSR can be enabled
  later with a guardrail pass rather than a rewrite.

When SSR is enabled later:

- Replace `localStorage` auth with an HttpOnly session cookie or a Nuxt server
  proxy to Laravel.
- Move `window` / `document` / `Audio` access into `onMounted`, `import.meta.client`,
  `.client.ts` plugins, or `<ClientOnly>`.
- Make fixtures deterministic and JSON-serializable.
- Add `NuxtLoadingIndicator`; `spa-loading-template.html` is no longer used
  globally.
- Deploy with a Node/edge server instead of static files.

## Styling

The current styles are compiled. Do not rebuild them with Tailwind or a new
design system.

- Copy `public/css/app.css` to `frontend/public/css/app.css`.
- Copy `public/fonts` and `public/ElaAdmin` to `frontend/public/`.
- Load `app.css` globally from `nuxt.config.ts` `app.head.link`.
- Load `ElaAdmin/css/cs-skin-elastic.css` and `ElaAdmin/css/style.css` only in
  `app/layouts/admin.vue` with `useHead`.
- Keep the same link order as `layouts/master.blade.php`:
  1. `css/app.css`
  2. `ElaAdmin/css/cs-skin-elastic.css`
  3. `ElaAdmin/css/style.css`
- Keep component `<style scoped>` blocks. Convert `::v-deep` / `/deep/` to
  `:deep()`.
- Do not install jQuery or Bootstrap JS. Bootstrap 4 CSS is already in
  `app.css`. Modals, dropdowns, and the mobile navbar are controlled by Vue
  state.

Mock media lives under `frontend/public/storage/...` and uses the same URL shape
as Laravel's `asset('/storage/...')` output:

```
/storage/site-img/logo.svg
/storage/beats/covers/beat-01.svg
/storage/beats/samples/beat-01.wav
/storage/drumkits/covers/kit-01.svg
/storage/drumkits/samples/kit-01.wav
/storage/blogs/blog-01.svg
/storage/gallery/GALLERY_01.SVG
```

## Auth

The mock phase uses a client-side session:

- `useAuthStore` holds `user`, `isAuthenticated`, and `isAdmin`.
- Login accepts any password for the seeded users in
  `shared/mocks/users.ts`.
- The admin user has `access: '0'`; the non-admin user has `access: '1'`.
- `app/middleware/auth.ts` redirects unauthenticated users to
  `/login?redirect=...`.
- Admin pages declare:

```ts
definePageMeta({
  layout: 'admin',
  middleware: 'auth',
})
```

- Logout clears the store and localStorage and navigates to `/`.

Later, Laravel session auth can replace the mock store. The likely shape is a
Nuxt server proxy to keep cookies same-origin, or `$fetch` with
`credentials: 'include'` plus CORS credentials on the Laravel side.

## Data layer

```
shared/types  ->  shared/mocks  ->  app/api/*  ->  pages/components
```

- Pages never import fixtures directly.
- Every repository returns `Promise<Paginated<T>>` or `Promise<T>`.
- `app/api/client.ts` owns `USE_MOCKS`.
- Mock mutations update in-memory arrays so create/update/delete visibly change
  the UI during a session. A reload resets to the fixture state.
- The mock delay is `import.meta.server ? 0 : 300` so a future SSR phase does not
  pay the delay on the server.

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

## Phases

### Phase 1 — Docs and scaffold

- Five docs, `opencode.json`, `frontend/` package, Nuxt config, TypeScript
  strict, Pinia, ESLint, SPA loading template.
- Copied CSS, fonts, ElaAdmin, and a generated logo.
- Acceptance: `pnpm dev` renders a styled empty shell; `pnpm typecheck` passes.

### Phase 2 — Types and fixtures

- All entity types, `Paginated<T>`, form payloads.
- One mock file per entity, deterministic timestamps and IDs.
- Mock media generated under `public/storage`.
- Acceptance: fixtures typecheck and every list has enough rows to paginate.

### Phase 3 — Repositories

- `app/api/*` functions for every endpoint used by the SPA.
- `USE_MOCKS` switch and Laravel-shaped envelopes.
- Mock mutations update in-memory state.
- Acceptance: a temporary page can call every repository and render the result.

### Phase 4 — Shell and public pages

- `default` layout: Navbar, Footer, MusicPlayer.
- Shared: `BaseModal`, `useToast`, `useClipboard`, `useSeo`, `Share`,
  `SimplePlayer`.
- Public pages: Home, Tracks, Soundkits, Drumkit detail, Blog posts, Blog post,
  Donate, Info, Checkout, Terms, Cancel newsletter, 404.
- Acceptance: every public URL renders from fixtures at 1440 / 1024 / 800 / 760 /
  523 px.

### Phase 5 — Auth and admin

- `auth` layout, `/login`, `auth` middleware.
- `admin` layout: AdminSidebar, AdminNav.
- Admin pages under `/admin`: Dashboard, Beats, Beat, Drumkits, Drumkit, Blogs,
  Blog, Gallery.
- Acceptance: login as admin, visit every admin URL, create/update/delete against
  mocks, logout.

### Phase 6 — Interaction pass

- Cart persistence, player controls, modals, toasts, upload previews, search,
  pagination, form validation.
- Acceptance: no console errors; all buttons have a visible result.

### Phase 7 — Parity and handoff

- Visual check at the five breakpoints.
- `pnpm typecheck` and `pnpm build`.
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

The mock layer is designed so the swap is one layer:

1. Set `NUXT_PUBLIC_USE_MOCKS=false`.
2. Point `NUXT_PUBLIC_API_BASE` at Laravel.
3. Add session auth (Sanctum or Laravel session via a proxy).
4. Replace mock upload handlers with real `FormData` requests.
5. Extend the Laravel resources with the admin-only fields listed in
   `TYPES.md` (`basic`, `premium`, `unlimited`, `drumlink`, and `type` for blog
   updates).
