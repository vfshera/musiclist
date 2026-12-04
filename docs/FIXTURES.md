# Fixtures

The app runs entirely on typed fixtures served by the Nitro BFF. Pages read
through `useFetch` from `/api/...`; they never import a fixture or call a
repository. The Nitro handlers import the mutable database in
`shared/mocks/db.ts` and map it into public or admin DTOs.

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
| `/api/beats` | 8 | 2 |
| `/api/admin/beats` | 8 | 2 |
| `/api/drumkits` | 12 | 2 |
| `/api/admin/drumkits` | 8 | 2 |
| `/api/blogs` | 10 | 2 |
| `/api/admin/blogs` | 10 | 2 |
| `/api/gallery` | 8 | 2 |
| `/api/admin/gallery` | 8 | 2 |

The home page is not paginated: `/api/home` returns the first 8 beats, 12
drumkits, 4 blogs, and 8 gallery images.

## File map

```
frontend/shared/mocks/
  users.ts        # 2 users; id 1 is the demo admin
  auth.ts         # strict demo credentials
  beats.ts        # 12 BeatAdmin records
  drumkits.ts     # 14 DrumkitAdmin records
  blogs.ts        # 12 BlogAdmin records
  gallery.ts      # 12 GalleryImage records
  categories.ts   # 6 Category records
  prices.ts       # 3 Price records
  stats.ts        # Stats
  db.ts           # mutable in-memory arrays built from the files above
  helpers.ts      # fixture dates, paginate, nextId
  index.ts        # re-exports
```

`db.ts` is the only mutable module. It is imported by Nitro handlers, not by the
client bundle:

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

Reads map the database through DTO functions in `server/utils/mock.ts`:

- `toPublicBeat` strips `basic`, `premium`, and `unlimited`.
- `toPublicDrumkit` strips `drumlink`.
- `toPublicBlog` strips `type`.

Admin endpoints return the full records.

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
| 1 | Admin | `admin@musiclist.test` | `"0"` | Admin |
| 2 | Jane Doe | `jane@example.test` | `"1"` | Regular user |

Login is strict: `server/api/auth/login.post.ts` accepts only
`admin@musiclist.test` / `password123` from `shared/mocks/auth.ts`. Any other
combination returns `401 Invalid credentials.` The password is compared in the
handler and is never stored in the session.

The session payload contains the public user (`id`, `name`, `email`, `access`)
in a sealed HttpOnly cookie managed by `nuxt-auth-utils`. Admin routes require
`access === "0"`; Jane can receive a session only if the mock login rules are
changed to allow her, and would still be rejected by `requireAdmin`.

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

`amount` is a string, matching the database. `/api/catalog` returns
`{ prices, basicPrice }`, where `basicPrice` is the `BSC` row or `null`.
`useCatalog()` exposes `basicPrice`, `prices`, `priceFor()`, and `savePrice()`,
and guards the nullable basic price.

## Media

All media is generated locally. No external image or audio requests.

```
frontend/public/storage/
  site-img/logo.svg
  site-img/adminlogo.svg
  site-img/artist.svg
  beats/covers/beat-01.svg ... beat-12.svg
  beats/samples/beat-01.wav ... beat-12.wav
  drumkits/covers/kit-01.svg ... kit-14.svg
  drumkits/samples/kit-01.wav ... kit-14.wav
  blogs/blog-01.svg ... blog-12.svg
  gallery/GALLERY_01.svg ... GALLERY_12.svg
```

`frontend/scripts/generate-mock-media.mjs` writes them:

- **Covers**: 800×800 SVG, gradient background, large initials, title, and a
  small `BEATS / DRUMKITS` label. Each record gets a different hue.
- **Blog images**: 1200×600 SVG with the title and category.
- **Gallery**: 800×800 SVG with a number and a gradient.
- **Logos**: `MUSICLIST` wordmarks for the public and admin shells.
- **Artist portrait**: `artist.svg`, a neutral placeholder used by the terms
  page and any future biography block.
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

## Nitro BFF

All reads are `useFetch("/api/...")` calls. The Nitro handlers in `server/api`
own the fixture access and return JSON:

| Handler | Source | Notes |
|---|---|---|
| `GET /api/home` | `db.beats`, `db.drumkits`, `db.blogs`, `db.gallery` | First 8 / 12 / 4 / 8 records, public DTOs |
| `GET /api/beats?page=` | `db.beats` | 8/page, public `Beat` |
| `GET /api/beats/:id` | `db.beats` | Public `Beat`, 404 when missing |
| `GET /api/drumkits?page=` | `db.drumkits` | 12/page, public `Drumkit` |
| `GET /api/drumkits/:id` | `db.drumkits` | Public `Drumkit`, 404 when missing |
| `GET /api/blogs?page=` | `db.blogs` | 10/page, public `Blog` |
| `GET /api/blogs/:id` | `db.blogs` | Public `Blog`, 404 when missing |
| `GET /api/gallery?page=` | `db.gallery` | 8/page |
| `GET /api/catalog` | `db.prices` | `{ prices, basicPrice }` |
| `GET /api/admin/beats?page=` | `db.beats` | Admin only, full `BeatAdmin`, 8/page |
| `GET /api/admin/beats/:id` | `db.beats` | Admin only, full record |
| `GET /api/admin/drumkits?page=` | `db.drumkits` | Admin only, full `DrumkitAdmin`, 8/page |
| `GET /api/admin/drumkits/:id` | `db.drumkits` | Admin only, full record |
| `GET /api/admin/blogs?page=` | `db.blogs` | Admin only, full `BlogAdmin`, 10/page |
| `GET /api/admin/blogs/:id` | `db.blogs` | Admin only, full record |
| `GET /api/admin/gallery?page=` | `db.gallery` | Admin only, 8/page |
| `GET /api/admin/categories` | `db.categories` | Admin only |
| `GET /api/admin/stats` | `db.beats`, `db.drumkits` | Admin only, `{ beats, kits }` |
| `GET /api/downloads/beats/:id` | `db.beats` | Mock ZIP payload, public |
| `GET /api/downloads/drumkits/:id` | `db.drumkits` | Mock ZIP payload, public |

Writes use `$fetch` through thin wrappers in `app/api/*`:

| Wrapper | Request |
|---|---|
| `createBeat` / `updateBeat` / `deleteBeat` | `POST /api/admin/beats`, `POST /api/admin/beats/:id`, `DELETE /api/admin/beats/:id` |
| `createDrumkit` / `updateDrumkit` / `deleteDrumkit` | `POST /api/admin/drumkits`, `POST /api/admin/drumkits/:id`, `DELETE /api/admin/drumkits/:id` |
| `createBlog` / `updateBlog` / `deleteBlog` | `POST /api/admin/blogs`, `POST /api/admin/blogs/:id`, `DELETE /api/admin/blogs/:id` |
| `createGalleryImage` / `deleteGalleryImage` | `POST /api/admin/gallery`, `DELETE /api/admin/gallery/:id` |
| `createCategory` / `deleteCategory` | `POST /api/admin/categories`, `DELETE /api/admin/categories/:id` |
| `updatePrice` | `POST /api/admin/prices/:id` |
| `downloadBeat` / `downloadDrumkit` | `GET /api/downloads/...` with `responseType: "blob"` |
| `sendContact` / `subscribeNewsletter` / `unsubscribe` / `donate` | `POST /api/contact`, `/api/newsletter`, `/api/newsletter/cancel`, `/api/donate` |
| login | `POST /api/auth/login`; logout uses `useUserSession().clear()` |

All admin handlers call `requireAdmin(event)` first. Multipart forms are parsed
by `readForm()`; uploaded files become data URLs via `uploadUrl()`.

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
- **Delete**: splice by `id`. A missing id returns a 404.
- **Uploads**: uploaded files are inlined as data URLs by `uploadUrl()` and
  stored on the record, so previews survive navigation without disk writes.
- **Downloads**: the server returns a small mock ZIP payload with the right
  `Content-Disposition`; the content is not a real archive.

The database is module-level, so mutations are visible to every request until
the Nitro process restarts.

## Switching to the real API

There is no runtime mock switch. The swap point is the Nitro layer:

1. Replace fixture reads inside `server/api/**` with calls to Laravel,
   forwarding the session cookie server-to-server.
2. Keep `requireAdmin()` in front of every `/api/admin/**` handler; Laravel must
   enforce the same rule.
3. Keep the public DTO mappers so admin-only fields never leak from public
   endpoints.
4. Replace `server/api/auth/login.post.ts` with Laravel session or token
   exchange while still calling `setUserSession` with the same user shape.
5. Replace mock upload handling with real file storage and return public URLs.
6. Extend the Laravel resources with the admin-only fields listed in `TYPES.md`
   (`basic`, `premium`, `unlimited`, `drumlink`, and `type` for blog updates).

Pages do not change: they keep calling the same `/api/...` read URLs and
mutation wrappers.

## Rules

- Pages and components never import `#shared/mocks/*`; only `server/api/**`
  does.
- Fixtures never import Vue, Nuxt, or `$fetch`.
- No fixture uses randomness or the current clock.
- Every list has enough rows to show pagination.
- Every record has a cover/image and a sample where the model expects one.
- Fixture URLs match the real `/storage/...` shape, so swapping the API does not
  change the markup.
