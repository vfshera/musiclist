# Routes

Nuxt 4 uses file-based routing under `frontend/app/pages/`. Route names are
overridden with `definePageMeta({ name })` so every name used by the Vue 2
router keeps working.

## URL map

| URL | Nuxt file | Route name | Layout | Middleware |
|---|---|---|---|---|
| `/` | `pages/index.vue` | `index` | `default` | — |
| `/admin` | `pages/admin/index.vue` | `dashboard` | `admin` | `auth` |
| `/donate` | `pages/donate.vue` | `donate` | `default` | — |
| `/newsletter/:id/cancel/:mail` | `pages/newsletter/[id]/cancel/[mail].vue` | `newsletter-cancel` | `default` | — |
| `/info` | `pages/info.vue` | `info` | `default` | — |
| `/checkout` | `pages/checkout.vue` | `checkout` | `default` | — |
| `/terms-and-conditions` | `pages/terms-and-conditions.vue` | `terms` | `default` | — |
| `/admin/beats` | `pages/admin/beats/index.vue` | `adminBeats` | `admin` | `auth` |
| `/tracks` | `pages/tracks.vue` | `allTracks` | `default` | — |
| `/admin/beats/:id/:title` | `pages/admin/beats/[id]/[title].vue` | `viewBeat` | `admin` | `auth` |
| `/admin/drumkits` | `pages/admin/drumkits/index.vue` | `adminDrumkits` | `admin` | `auth` |
| `/soundkits` | `pages/soundkits.vue` | `allDrumkits` | `default` | — |
| `/admin/drumkits/:id/:title` | `pages/admin/drumkits/[id]/[title].vue` | `viewDrumkit` | `admin` | `auth` |
| `/drumkit/show/:id/:title` | `pages/drumkit/show/[id]/[title].vue` | `drumkitView` | `default` | — |
| `/admin/blogs` | `pages/admin/blogs/index.vue` | `adminBlogs` | `admin` | `auth` |
| `/blog-posts` | `pages/blog-posts.vue` | `frontBlogs` | `default` | — |
| `/admin/blogs/:id/:title` | `pages/admin/blogs/[id]/[title].vue` | `blog` | `admin` | `auth` |
| `/blogpost/:id/:title` | `pages/blogpost/[id]/[title].vue` | `blogPost` | `default` | — |
| `/admin/gallery` | `pages/admin/gallery.vue` | `adminGallery` | `admin` | `auth` |
| `/login` | `pages/login.vue` | `login` | `auth` | `guest` |
| anything else | `app/error.vue` | — | — | — |

Compatibility-critical names (used by the old `$router.push` calls):
`allTracks`, `viewBeat`, `allDrumkits`, `viewDrumkit`, `drumkitView`,
`frontBlogs`, `blog`, `blogPost`.

The other names are new but stable. Use them instead of hard-coded paths in
`navigateTo`.

## Page meta

```ts
// app/pages/tracks.vue
definePageMeta({
  name: 'allTracks',
  layout: 'default',
})
```

```ts
// app/pages/admin/index.vue
definePageMeta({
  name: 'dashboard',
  layout: 'admin',
  middleware: 'auth',
})
```

`layout` and `middleware` are optional when they match the default. They are
declared explicitly on every admin page so the intent is visible.

## Layouts

### `default`

Public shell: `AppNavbar`, `NuxtPage`, `AppFooter`, `MusicPlayer`.

Used by `/`, `/tracks`, `/soundkits`, `/drumkit/show/...`, `/blog-posts`,
`/blogpost/...`, `/donate`, `/info`, `/checkout`, `/terms-and-conditions`, and
the newsletter cancel page.

### `admin`

Admin shell: `AdminSidebar`, `AdminNav`, `NuxtPage`, admin footer.

Used by `/admin`, `/admin/beats`, `/admin/beats/...`, `/admin/drumkits`,
`/admin/drumkits/...`, `/admin/blogs`, `/admin/blogs/...`, and `/admin/gallery`.

The ElaAdmin CSS is loaded here, not globally:

```ts
useHead({
  link: [
    { rel: 'stylesheet', href: '/ElaAdmin/css/cs-skin-elastic.css' },
    { rel: 'stylesheet', href: '/ElaAdmin/css/style.css' },
  ],
})
```

`app.css` is global (see `NUXT-MIGRATION.md`). The order stays
`app.css` → `cs-skin-elastic.css` → `style.css`.

### `auth`

Minimal centered shell for `/login`. No navbar, footer, or player.

### Errors

`app/error.vue` renders the styled 404/500 page. It is outside the layout
system. It offers a link to `/` and a "back" button.

## Dynamic params

All detail pages fetch by `id`. The `title` segment is cosmetic and exists for
URL parity.

```ts
const route = useRoute()
const id = computed(() => Number(route.params.id))

if (!Number.isInteger(id.value) || id.value <= 0) {
  throw createError({ statusCode: 404, statusMessage: 'Beat not found' })
}
```

Generate links with the same slug rule as the old app:

```ts
// shared/utils/slug.ts
export function slugifyTitle(title: string): string {
  return title.toLowerCase().replace(/ /g, '-')
}
```

```vue
<NuxtLink
  :to="{
    name: 'viewBeat',
    params: { id: beat.id, title: slugifyTitle(beat.title) },
  }"
>
```

`title` may contain characters that are not URL-safe. `NuxtLink` encodes params
automatically. Do not pre-encode.

### Admin vs public drumkit routes

The admin editor and the public detail page use separate paths:

- `/admin/drumkits/:id/:title` → `viewDrumkit` (admin shell, auth)
- `/drumkit/show/:id/:title` → `drumkitView` (public shell)

Because the paths no longer overlap, there is no static/dynamic segment ranking
issue. Detail pages still reject non-numeric ids with a 404.

## Auth

The old guard:

```js
localStorage.getItem('isLoggedIn') &&
JSON.parse(localStorage.getItem('LoggedInAs')).access == 0
```

The new guard uses `useAuthStore()`:

```ts
// app/middleware/auth.ts
export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()

  if (!auth.isAdmin) {
    return navigateTo({
      path: '/login',
      query: { redirect: to.fullPath },
    })
  }
})
```

- `isAdmin` means `user?.access === '0'`.
- A logged-in regular user (`access: '1'`) is still redirected.
- The old app redirected to `/`; the new app redirects to `/login` so the user
  can sign in.
- `app/middleware/guest.ts` redirects an authenticated admin away from `/login`
  to `/admin`.

Login:

```ts
const auth = useAuthStore()
const route = useRoute()

await auth.login({ email, password })

const redirect = route.query.redirect
const target =
  typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
    ? redirect
    : '/admin'

await navigateTo(target)
```

Only same-origin absolute paths are accepted, which prevents an open redirect.

Logout clears the store and `localStorage`, then navigates to `/`.

## Pagination

The old app stored pagination links and requested `links.next` directly. The new
app uses `?page=` so refresh and back/forward keep position.

```ts
const route = useRoute()
const router = useRouter()

const page = computed(() => {
  const value = Number(route.query.page)
  return Number.isInteger(value) && value > 0 ? value : 1
})

const { data, pending, error } = await useAsyncData(
  () => `tracks-${page.value}`,
  () => getFrontBeats(page.value),
  { watch: [page] },
)

function goToPage(next: number) {
  router.push({ query: { ...route.query, page: next } })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
```

Rules:

- Page 1 omits `?page=1` when possible.
- Invalid values (`0`, `abc`, negative) fall back to 1.
- Out-of-range values are clamped by the repository's `paginate()` helper.
- Search stays client-side over the current page, matching the old behavior.
  Searching across all pages would require a server-side query; not in phase 1.

## Data fetching

Every page fetches through `app/api/*`, never from fixtures.

```ts
const { data: beat, pending, error } = await useAsyncData(
  () => `beat-${id.value}`,
  () => getBeat(id.value),
  { watch: [id] },
)
```

- `pending` replaces the old `isProcessing` boolean.
- `error` replaces `.catch(err => console.log(err))`. Render an inline error
  state, not a blank page.
- A missing record throws `createError({ statusCode: 404 })`.
- Detail pages refetch when the `id` param changes, which the old app did not do.

## SEO

The old helper set `document.title` to
`"<subject> - Tony Gregory | Tony On The Track"`. Replace it with
`useSeoMeta`:

```ts
useSeoMeta({
  title: 'Beats - Tony Gregory | Tony On The Track',
  ogTitle: 'Beats - Tony Gregory | Tony On The Track',
  description: '...',
})
```

| Page | Subject |
|---|---|
| `/` | `Home` |
| `/tracks` | `Beats` |
| `/soundkits` | `Drumkits` |
| `/blog-posts` | `Blogs` |
| `/checkout` | `Checkout` |
| `/donate` | `Donation` |
| `/terms-and-conditions` | `Terms & Conditions` |
| `/blogpost/:id/:title` | Post title |
| `/drumkit/show/:id/:title` | `"<title> <type>"` |
| `/login` | `Login` |
| admin pages | `ADMIN \| <page>` |

Detail pages should also set `ogImage` to the record image and
`ogDescription` to a short excerpt.

## Scroll behavior

The old pages called `window.scrollTo(0, 0)` after fetches. Nuxt handles this
with `app/router.options.ts`:

```ts
import type { RouterConfig } from '@nuxt/schema'

export default <RouterConfig>{
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
}
```

Pagination additionally scrolls to the top after changing `?page=`.

## 404

The old `*` route rendered `NotFound` inside whichever shell the user had. The
new `app/error.vue` is standalone.

```ts
// app/error.vue
const props = defineProps<{ error: NuxtError }>()

function goHome() {
  clearError({ redirect: '/' })
}
```

- Unknown paths show the public-styled 404.
- `createError` from a detail page shows the same component with the message.
- `clearError` resets the app state before navigating.

## Legacy behavior kept

- `/blog-posts` fetches `getAdminBlogs` (10 per page), matching
  `FrontBlogs.vue`, even though the endpoint is named admin.
- `/admin/blogs` also fetches `getAdminBlogs`.
- Home fetches only the first 4 blogs via `getBlogs`.
- `/admin/gallery` is admin-only, but `getGallery` itself is public.
- `/admin/beats/:id/:title` is admin-only, but `getBeat` itself is public.
- The title segment is ignored when fetching.
- `/admin` is the admin dashboard, not the public home page.

## Not ported

| Old route | Reason |
|---|---|
| `*` | Replaced by `app/error.vue` |
| `/mailtest` | Laravel mail preview, not part of the SPA |
| `/login`, `/register`, `/password/*` | Laravel auth views; replaced by the mock `/login` page |
| `/c2b`, `/b2c`, `/stkpush`, etc. | Payment provider callbacks, backend only |
| `/user` | Replaced by the auth store in mock mode |
