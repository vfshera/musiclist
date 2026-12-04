# Types

All shared types live in `frontend/shared/types/`. They are pure TypeScript with
no Vue or Nuxt imports so `shared/mocks`, `server/api`, and `app/api` can use
them.

```
shared/types/
  api.ts          # Paginated<T>, links, meta, errors, mutation results
  beat.ts         # Beat, BeatAdmin, BeatFormPayload
  blog.ts         # Blog, BlogAdmin, BlogFormPayload
  drumkit.ts      # Drumkit, DrumkitAdmin, DrumkitFormPayload
  gallery.ts      # GalleryImage, GalleryFormPayload
  price.ts        # Price, LicenseCode, PriceFormPayload
  category.ts     # Category, CategoryFormPayload
  user.ts         # User, AuthSession, LoginPayload
  misc.ts         # Stats, Song, ContactPayload, NewsletterPayload, DonatePayload
  index.ts        # re-exports
```

## API envelope

Laravel resource collections return `{ data, links, meta }`. The UI only reads
`meta.current_page`, `meta.last_page`, and `links.*`, but the full envelope is
typed so the shape is explicit.

```ts
// shared/types/api.ts
export interface PaginationLink {
  url: string | null
  label: string
  active: boolean
}

export interface PaginationLinks {
  first: string | null
  last: string | null
  prev: string | null
  next: string | null
}

export interface PaginationMeta {
  current_page: number
  from: number | null
  last_page: number
  links: PaginationLink[]
  path: string
  per_page: number
  to: number | null
  total: number
}

export interface Paginated<T> {
  data: T[]
  links: PaginationLinks
  meta: PaginationMeta
}

export interface ApiError {
  status: number
  message: string
  errors?: Record<string, string[]>
}

/** Laravel mutations return a plain-text message. */
export type MutationMessage = string
```

`PaginationLink.label` is the HTML Laravel emits (`&laquo; Previous`), so it is
not used for rendering. Build pagination controls from `current_page` and
`last_page` instead.

## Beat

```ts
// shared/types/beat.ts
export type LicenseCode = 'BSC' | 'PRE' | 'UNL'

export interface Beat {
  id: number
  title: string
  /** Comma-separated in the API, e.g. "Trap, Dark, 140 BPM". */
  tags: string
  bpmkey: string
  cover: string
  sample: string
  isPaid: boolean
  /** Capital P is part of the API contract. Always "BSC" from the server. */
  Purchase: LicenseCode
}

/** Admin edit form needs fields the public resource does not expose. */
export interface BeatAdmin extends Beat {
  basic: string
  premium: string
  unlimited: string
}

export interface BeatFormPayload {
  title: string
  /** Joined with commas before sending. */
  tags: string
  bpmkey: string
  isPaid: boolean
  cover: File | null
  sample: File | null
  basic: string
  premium: string
  unlimited: string
}
```

Field mapping:

| TS | Laravel resource | DB column | Notes |
|---|---|---|---|
| `id` | `id` | `id` | |
| `title` | `title` | `title` | |
| `tags` | `tags` | `tags` | Comma-separated string, split only for display |
| `bpmkey` | `bpmkey` | `bpmkey` | |
| `cover` | `cover` | `cover` | Resource prefixes `/storage/beats/covers/` |
| `sample` | `sample` | `sample` | Resource prefixes `/storage/beats/samples/` |
| `isPaid` | `isPaid` | `ispaid` | Boolean cast in resource |
| `Purchase` | `Purchase` | — | Hard-coded `"BSC"` by the resource |
| `basic` | — | `basic` | Admin only; requires a resource change |
| `premium` | — | `premium` | Admin only; requires a resource change |
| `unlimited` | — | `unlimited` | Admin only; requires a resource change |

## Blog

```ts
// shared/types/blog.ts
export interface Blog {
  id: number
  title: string
  /** HTML from TipTap. Rendered with v-html. */
  content: string
  image: string
  reflink: string
  /** ISO 8601 timestamp from Laravel. */
  created_at: string
  /** Resource name for the DB column `type`. */
  category: string
}

export interface BlogAdmin extends Blog {
  /** Same value as `category`; the admin form and update endpoint use `type`. */
  type: string
}

export interface BlogFormPayload {
  title: string
  /** Sent as `type`. */
  category: string
  reflink: string
  content: string
  image: File | null
}
```

`BlogController@update` requires `type`; the old `Blog.vue` never sends it. The
server handler maps `category` to `type` in the request body and returns a `Blog`
with both fields populated.

## Drumkit

```ts
// shared/types/drumkit.ts
export interface Drumkit {
  id: number
  title: string
  type: string
  about: string
  image: string
  sample: string
  /** Numeric price; 0 means free. */
  price: number
  /** Display string: "$12.00" or "FREE". */
  dprice: string
  isFree: boolean
}

export interface DrumkitAdmin extends Drumkit {
  drumlink: string
}

export interface DrumkitFormPayload {
  title: string
  type: string
  about: string
  price: number
  drumlink: string
  image: File | null
  sample: File | null
}
```

`dprice` is built as `'$' + price` when `price > 0`, otherwise `'FREE'`. It is
not stored. The admin form edits `price` as a number, so `dprice` is recomputed
on save.

## Gallery

```ts
// shared/types/gallery.ts
export interface GalleryImage {
  id: number
  img_url: string
  /** Uppercased filename, as returned by the resource. */
  name: string
}

export interface GalleryFormPayload {
  image: File | null
}
```

## Price

```ts
// shared/types/price.ts
import type { LicenseCode } from './beat'

export interface Price {
  id: number
  name: string
  code: LicenseCode
  /** String in the database and API, e.g. "29.99". */
  amount: string
  created_at?: string
  updated_at?: string
}

export interface PriceFormPayload {
  amount: string
}
```

`/prices` returns all rows. `/basic` returns an array containing only the `BSC`
row; the UI uses the first element. Model it as `Price[]` and guard the empty
case.

## Category

```ts
// shared/types/category.ts
export interface Category {
  id: number
  name: string
}

export interface CategoryFormPayload {
  name: string
}
```

`CategoryController@index` selects only `id` and `name`, so timestamps are not
part of the response.

## User and auth

```ts
// shared/types/user.ts
export interface User {
  id: number
  name: string
  email: string
  email_verified_at: string | null
  /** "0" = admin, "1" = regular user. String in the database. */
  access: '0' | '1'
  created_at: string
  updated_at: string
}

export interface AuthSession {
  user: User | null
  isLoggedIn: boolean
}

export interface LoginPayload {
  email: string
  password: string
}
```

`GET /user` returns the authenticated user with `password` and
`remember_token` hidden. `access` stays a string because the column is a
`string`, not an integer.

## Misc

```ts
// shared/types/misc.ts
export interface Stats {
  beats: number
  kits: number
}

export interface Song {
  title: string
  cover: string
  sample: string
}

export interface ContactPayload {
  name: string
  email: string
  subject: string
  message: string
}

export interface NewsletterPayload {
  email: string
}

export type DonationProcessor = 'paypal' | 'mpesa'

export interface DonatePayload {
  amount: number
  processor: DonationProcessor
  email: string
  phone: string
}
```

`Song` is the player's view model. It is built from a `Beat` or `Drumkit`, not
fetched.

## Admin view models

The public DTOs in `server/utils/mock.ts` intentionally omit admin-only fields.
The mock BFF returns complete records from the admin endpoints, but the real
Laravel API must be extended before cutover:

| Type | Extra field | Required change |
|---|---|---|
| `BeatAdmin` | `basic`, `premium`, `unlimited` | Add the three columns to `BeatsResource` |
| `BlogAdmin` | `type` | Add `'type' => $this->type` to `BlogsResource` |
| `DrumkitAdmin` | `drumlink` | Add `'drumlink' => $this->drumlink` to `DrumkitsResource` |

Until then, the mock BFF is the only supported mode for admin edit screens.
`FIXTURES.md` documents the public DTO mappers and the admin endpoints.

## Naming rules

- Preserve API names exactly, including `Purchase`, `dprice`, `isPaid`, and
  `img_url`. Do not camel-case them in the type layer.
- New client-only types use camelCase (`BeatFormPayload`).
- `Blog.category` is the public name; `BlogAdmin.type` is the write-side name.
  Both are present on admin records.
- Never type `amount` or `price` as a number when the API returns a string.
  `Price.amount` is a string; `Drumkit.price` is a number.
