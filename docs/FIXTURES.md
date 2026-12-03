# Fixtures

Phase 1 runs entirely on typed fixtures. No page imports a fixture directly:
pages call `app/api/*`, and the repository decides between fixtures and the real
Laravel API.

## Dataset

| Entity | Rows | Why this count |
|---|---|---|
| Users | 2 | One admin (`access: "0"`), one regular user (`access: "1"`) |
| Beats | 12 | 8 paid + 4 free; 8/page gives 2 pages on both beat lists |
| Drumkits | 14 | 10 paid + 4 free; 12/page front, 8/page admin |
| Blogs | 12 | 4/page on Home, 10/page on the blog list, so both paginate |
| Gallery | 12 | 8/page gives 2 pages |
| Categories | 6 | Five original categories plus `Production` |
| Prices | 3 | `BSC`, `PRE`, `UNL` |
| Stats | 1 | `{ beats: 12, kits: 14 }` |

Pagination sizes copied from the controllers:

| Endpoint | Per page | Fixture pages |
|---|---|---|
| `/frontBeats` | 8 | 2 |
| `/getBeats` | 8 | 2 |
| `/frontDrumkits` | 12 | 2 |
| `/getDrumkits` | 8 | 2 |
| `/getBlogs` | 4 | 3 |
| `/adminBlogs` | 10 | 2 |
| `/getGallery` | 8 | 2 |

## File map

```
frontend/shared/mocks/
  users.ts        # 2 users
  beats.ts        # 12 BeatAdmin records
  drumkits.ts     # 14 DrumkitAdmin records
  blogs.ts        # 12 BlogAdmin records
  gallery.ts      # 12 GalleryImage records
  categories.ts   # 6 Category records
  prices.ts       # 3 Price records
  stats.ts        # Stats
  db.ts           # mutable in-memory arrays built from the files above
  helpers.ts      # clone, paginate, delay, nextId
  index.ts        # re-exports
```

`db.ts` is the only mutable module:

```ts
import { beats as beatFixtures } from './beats'

export const db = {
  beats: structuredClone(beatFixtures),
  drumkits: structuredClone(drumkitFixtures),
  blogs: structuredClone(blogFixtures),
  gallery: structuredClone(galleryFixtures),
  categories: structuredClone(categoryFixtures),
  prices: structuredClone(priceFixtures),
}
```

Repositories import `db`, never the fixture files. Reads return
`structuredClone(...)` so a component cannot accidentally mutate the store.

## Determinism

Fixtures must be identical on every load:

- No `Math.random()`, no `Date.now()`, no `new Date()` at module scope.
- IDs are explicit and contiguous.
- `created_at` values are fixed, descending, and in ISO 8601:
  `2025-11-01T09:00:00.000Z`, `2025-10-30T09:00:00.000Z`, and so on.
- Mutation timestamps are the only place that calls `new Date()`. They are not
  part of the fixture baseline.
- Array order is the API order: newest first, matching
  `orderBy('created_at', 'DESC')`.

## Users

| id | name | email | access | Role |
|---|---|---|---|---|
| 1 | Tony Gregory | `tony@tonyonthetrack.test` | `"0"` | Admin |
| 2 | Jane Doe | `jane@example.test` | `"1"` | Regular user |

The login page accepts any non-empty password for these emails. The password is
never stored or checked in mock mode. Logging in as Jane succeeds but admin
routes redirect to `/login`, because the original guard requires `access == 0`.

## Beats

12 records, IDs 1–12, newest first.

- Paid: IDs 1–8, `isPaid: true`, `Purchase: 'BSC'`.
- Free: IDs 9–12, `isPaid: false`, `Purchase: 'BSC'`.
- `tags` are comma-separated, e.g. `"Trap, Dark, 140 BPM"`.
- `bpmkey` looks like `"140 BPM / F# Minor"`.
- `cover`: `/storage/beats/covers/beat-01.svg`.
- `sample`: `/storage/beats/samples/beat-01.wav`.
- `basic`, `premium`, `unlimited`:
  `/storage/beats/zips/beat-01-basic.zip`, `-premium.zip`, `-unlimited.zip`.
  These are placeholder URLs used by the edit form; the files do not exist.

Titles are varied enough to exercise truncation and search:
`Midnight Drive`, `Golden Hour`, `Concrete Jungle`, `Neon Lights`,
`Slow Burn`, `After Hours`, `First Light`, `Cloud Nine`, `Paper Planes`,
`Velvet Room`, `North Star`, `Echo Park`.

## Drumkits

14 records, IDs 1–14, newest first.

- Paid: IDs 1–10, prices from `9.99` to `49.99`.
- Free: IDs 11–14, `price: 0`, `dprice: 'FREE'`, `isFree: true`.
- `type`: `Trap`, `Afrobeat`, `Drill`, `R&B`, `Lo-Fi`, `House`.
- `about`: two or three sentences, long enough to wrap on mobile.
- `image`: `/storage/drumkits/covers/kit-01.svg`.
- `sample`: `/storage/drumkits/samples/kit-01.wav`.
- `drumlink`: `/storage/drumkits/zips/kit-01.zip` (placeholder).
- `dprice` is computed: `'$' + price` when paid, `'FREE'` when zero.

## Blogs

12 records, IDs 1–12, newest first.

- `category` values: `Music`, `Production`, `Entertainment`, `Educational`,
  `Self Help`, `Psychology`.
- `type` mirrors `category` on every record.
- `content` is simple HTML: `<p>`, `<h3>`, `<ul>`, `<blockquote>`. It must be
  valid when rendered with `v-html`.
- `image`: `/storage/blogs/blog-01.svg`.
- `reflink`: a real-looking external URL on some records, `''` on others.
- `created_at` is ISO 8601.

Titles: `How I Mix 808s`, `Building A Home Studio`, `The Anatomy Of A Trap Beat`,
`Five Plugins I Use Daily`, `Why Less Is More`, `Sampling Without Losing The
Groove`, `From Loop To Full Track`, `Mixing Vocals In A Bedroom`, `The Business
Of Beats`, `Staying Creative`, `My Favourite Drum Machines`, `Lessons From 100
Sessions`.

## Gallery

12 records, IDs 1–12.

- `img_url`: `/storage/gallery/GALLERY_01.svg`.
- `name`: `GALLERY_01.SVG` (uppercase filename, matching the resource).
- The admin gallery grid opens a preview modal and supports delete.
- The upload form accepts an image and prepends the new record.

## Prices

| id | name | code | amount |
|---|---|---|---|
| 1 | Basic License | `BSC` | `29.99` |
| 2 | Premium License | `PRE` | `49.99` |
| 3 | Unlimited License | `UNL` | `79.99` |

`amount` is a string, matching the database. `/basic` returns only the `BSC`
row as an array; the store exposes `basicPrice: Price | null` and guards it.

## Media

All media is generated locally. No external image or audio requests.

```
frontend/public/storage/
  site-img/logo.svg
  site-img/adminlogo.svg
  beats/covers/beat-01.svg ... beat-12.svg
  beats/samples/beat-01.wav ... beat-12.wav
  drumkits/covers/kit-01.svg ... kit-14.svg
  drumkits/samples/kit-01.wav ... kit-14.wav
  blogs/blog-01.svg ... blog-12.svg
  gallery/GALLERY_01.svg ... GALLERY_12.svg
```

`frontend/scripts/generate-mock-media.mjs` writes them:

- **Covers**: 800×800 SVG, gradient background, large initials, title, and a
  small `TONY ON THE TRACK` label. Each record gets a different hue.
- **Blog images**: 1200×600 SVG with the title and category.
- **Gallery**: 800×800 SVG with a number and a gradient.
- **Logos**: simple SVG wordmarks. The new components reference
  `adminlogo.svg` instead of the original `adminlogo.png`, because the repo does
  not ship the PNG.
- **Samples**: 44.1 kHz, mono, 16-bit PCM WAV, 1.2 seconds, sine tone with a
  short fade in/out. Each file uses a different frequency. This is enough for
  the player to load, seek, loop, and show a duration.

The script is idempotent: it skips existing files unless run with `--force`.

```json
{
  "scripts": {
    "mock:media": "node scripts/generate-mock-media.mjs",
    "mock:media:force": "node scripts/generate-mock-media.mjs --force"
  }
}
```

Total generated media is roughly 3 MB, almost all of it WAV.

## Mock repositories

Every repository lives in `app/api/` and has the same shape in mock and real
mode.

```ts
// app/api/beats.ts
export function getFrontBeats(page = 1): Promise<Paginated<Beat>>
export function getAdminBeats(page = 1): Promise<Paginated<BeatAdmin>>
export function getBeat(id: number): Promise<Beat>
export function createBeat(payload: BeatFormPayload): Promise<MutationMessage>
export function updateBeat(id: number, payload: BeatFormPayload): Promise<MutationMessage>
export function deleteBeat(id: number): Promise<MutationMessage>
export function downloadBeat(id: number): Promise<Blob>
```

Endpoint mapping:

| Repository | Mock source | Real endpoint |
|---|---|---|
| `getFrontBeats` | `db.beats`, 8/page | `GET /frontBeats` |
| `getAdminBeats` | `db.beats`, 8/page | `GET /getBeats` |
| `getBeat` | `db.beats` | `GET /getBeat/{id}` |
| `createBeat` | unshift `db.beats` | `POST /addBeat` |
| `updateBeat` | merge `db.beats` | `POST /updateBeat/{id}` |
| `deleteBeat` | splice `db.beats` | `DELETE /deleteBeat/{id}` |
| `downloadBeat` | generated Blob | `GET /downloadBeat/{id}` |
| `getFrontDrumkits` | `db.drumkits`, 12/page | `GET /frontDrumkits` |
| `getAdminDrumkits` | `db.drumkits`, 8/page | `GET /getDrumkits` |
| `getDrumkit` | `db.drumkits` | `GET /getDrumkit/{id}` |
| `createDrumkit` | unshift `db.drumkits` | `POST /addDrumkit` |
| `updateDrumkit` | merge `db.drumkits` | `POST /updateDrumkit/{id}` |
| `deleteDrumkit` | splice `db.drumkits` | `DELETE /deleteDrumkit/{id}` |
| `downloadDrumkit` | generated Blob | `GET /downloadDrumkit/{id}` |
| `getBlogs` | `db.blogs`, 4/page | `GET /getBlogs` |
| `getAdminBlogs` | `db.blogs`, 10/page | `GET /adminBlogs` |
| `getBlog` | `db.blogs` | `GET /getBlog/{id}` |
| `createBlog` | unshift `db.blogs` | `POST /addBlog` |
| `updateBlog` | merge `db.blogs` | `POST /updateBlog/{id}` |
| `deleteBlog` | splice `db.blogs` | `DELETE /deleteBlog/{id}` |
| `getGallery` | `db.gallery`, 8/page | `GET /getGallery` |
| `createGalleryImage` | unshift `db.gallery` | `POST /addGallery` |
| `deleteGalleryImage` | splice `db.gallery` | `DELETE /deleteGallery/{id}` |
| `getPrices` | `db.prices` | `GET /prices` |
| `getBasicPrice` | first `BSC` row | `GET /basic` |
| `updatePrice` | merge `db.prices` | `POST /uprice/{id}` |
| `getCategories` | `db.categories` | `GET /categories` |
| `createCategory` | unshift `db.categories` | `POST /category` |
| `deleteCategory` | splice `db.categories` | `DELETE /category/{id}` |
| `getStats` | `stats.ts` | `GET /adminstats` |
| `getUser` | current mock session | `GET /user` |
| `sendContact` | resolves message | `POST /contact` |
| `subscribe` | resolves message | `POST /subscribe` |
| `donate` | resolves message | `GET /stkpush` |

## Pagination helper

Laravel's envelope is reproduced exactly, including `links.first`,
`links.last`, `links.prev`, `links.next`, and the full `meta` block.

```ts
export function paginate<T>(
  items: T[],
  page: number,
  perPage: number,
  path: string,
): Paginated<T> {
  const total = items.length
  const lastPage = Math.max(1, Math.ceil(total / perPage))
  const current = Math.min(Math.max(1, page), lastPage)
  const start = (current - 1) * perPage
  const data = items.slice(start, start + perPage)

  const url = (p: number | null) =>
    p === null ? null : `${path}?page=${p}`

  return {
    data,
    links: {
      first: url(1),
      last: url(lastPage),
      prev: current > 1 ? url(current - 1) : null,
      next: current < lastPage ? url(current + 1) : null,
    },
    meta: {
      current_page: current,
      from: data.length ? start + 1 : null,
      last_page: lastPage,
      links: [],
      path,
      per_page: perPage,
      to: data.length ? start + data.length : null,
      total,
    },
  }
}
```

The UI uses `page` and `perPage`, not the URL strings. List pages read `?page=`
so refresh and back/forward keep position.

## Mock mutations

- **Create**: `id = nextId(collection)`, `created_at = new Date().toISOString()`,
  `unshift` so the new record is first, matching the API's newest-first order.
- **Update**: find by `id`, merge the payload, keep `id` and `created_at`.
  Recompute derived fields (`dprice`, `isFree`, `category`).
- **Delete**: splice by `id`. A missing id throws `ApiError` with status 404.
- **Uploads**: `File` inputs become `URL.createObjectURL(file)` for preview and
  are stored on the record. They remain valid for the lifetime of the document.
  A reload resets to the fixture URLs.
- **Downloads**: build a `Blob` containing a short text note and trigger a
  download named after the record. The content is not a real archive; the point
  is to exercise the button and the browser download flow.

All mutations go through `simulateLatency()`:

```ts
const delay = import.meta.server ? 0 : 250
```

`import.meta.server` is false in phase 1, but the guard keeps the fixtures safe
if SSR is enabled later.

## Switching to the real API

`app/api/client.ts` reads runtime config:

```ts
const config = useRuntimeConfig()
export const useMocks = config.public.useMocks
export const apiBase = config.public.apiBase
```

`nuxt.config.ts`:

```ts
runtimeConfig: {
  public: {
    useMocks: true,
    apiBase: '/',
  },
},
```

Environment overrides:

```bash
NUXT_PUBLIC_USE_MOCKS=false
NUXT_PUBLIC_API_BASE=https://api.tonyonthetrack.test
```

In real mode, repositories call `$fetch` with `credentials: 'include'` so the
Laravel session cookie is sent. Mock-only fields (`BeatAdmin.basic`, etc.) will
be missing until the Laravel resources are extended; see `TYPES.md`.

## Rules

- Pages and components never import `#shared/mocks/*`. Only `app/api/*` does.
- Fixtures never import Vue, Nuxt, or `$fetch`.
- No fixture uses randomness or the current clock.
- Every list has enough rows to show pagination.
- Every record has a cover/image and a sample where the model expects one.
- Fixture URLs match the real `/storage/...` shape, so swapping the API does not
  change the markup.
