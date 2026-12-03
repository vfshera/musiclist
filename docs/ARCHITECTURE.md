# musiclist — Application Map

Laravel 7 + Vue 2 SPA (vue-router in history mode, Vuex 3, Laravel Mix 5).
No Inertia is installed; the only mention is the roadmap line in `README.md`
("Upgrade to Laravel 8, Inertia Vue").

Generated from the source on branch `next` (base commit `d53c811`).

> **Migration docs:** the Nuxt 4 replacement is planned in
> [`NUXT-MIGRATION.md`](./NUXT-MIGRATION.md), with the type layer in
> [`TYPES.md`](./TYPES.md), fixtures in [`FIXTURES.md`](./FIXTURES.md), routes
> in [`NUXT-ROUTES.md`](./NUXT-ROUTES.md), and component mapping in
> [`COMPONENTS.md`](./COMPONENTS.md). This file remains the as-is map of the
> Laravel + Vue 2 app.

## 1. Request lifecycle

```
Browser
  -> routes/web.php
       exact match  -> controller -> JSON / Blade
       no match     -> catch-all
                         guest -> welcome.blade.php -> <entry>  (public shell)
                         auth  -> HomeController@index -> home.blade.php -> <master> (admin shell)
                                     -> resources/js/app.js
                                          -> vue-router -> routes.js
```

Both shells boot the same bundle and the same router, so the shell you get
depends on the session, not on the URL.

## 2. Laravel routes

### 2.1 Auth scaffolding — `Auth::routes(['register' => false])`

| Method | URI | Handler | Middleware | Consumer |
|---|---|---|---|---|
| GET/POST | `/login` | Auth\LoginController | guest | Blade |
| POST | `/logout` | Auth\LoginController | auth | AdminSidebar.vue |
| GET/POST | `/password/email`, `/password/reset`, `/password/reset/{token}` | Auth\ForgotPasswordController / ResetPasswordController | guest | Blade |

### 2.2 Public pages and forms

| Method | URI | Handler | Middleware | Consumer |
|---|---|---|---|---|
| GET | `/` | Closure -> `welcome` | web | public SPA shell |
| GET | `/mailtest` | Closure -> `mails.newsletter.subscribed` | web | debug leftover |
| GET | `/home` | HomeController@index -> `home` | auth (controller) | admin SPA shell |
| POST | `/contact` | ContactController@store | web | Home.vue |
| POST | `/subscribe` | NewsletterController@store | web | Home.vue |

### 2.3 M-Pesa (all public, no auth)

| Method | URI | Handler | Consumer |
|---|---|---|---|
| GET | `/c2b` | PaymentsController@c2b | none |
| GET | `/b2c` | PaymentsController@b2c | none |
| GET | `/registerurl` | PaymentsController@register_urls | none |
| GET | `/reverse` | PaymentsController@reverse | none |
| GET | `/balance` | PaymentsController@balance | none |
| GET | `/stkpush` | PaymentsController@stkpush | Donate.vue |
| POST | `/confirm` | PaymentsController@confirmmpesa | Safaricom callback |
| POST | `/validate` | PaymentsController@validatempesa | Safaricom callback |
| POST | `/result` | PaymentsController@result | Safaricom callback |
| POST | `/qtimeout` | PaymentsController@qtimeout | Safaricom callback |

### 2.4 Application routes (`middleware: auth`)

| Method | URI | Handler | Auth | Consumer |
|---|---|---|---|---|
| GET | `/user` | Closure -> auth user | yes | unused |
| GET | `/adminstats` | HomeController@stats | yes | Dashboard.vue |
| GET | `/categories` | CategoryController@index | yes | Blogs.vue |
| POST | `/category` | CategoryController@store | yes | Blogs.vue |
| DELETE | `/category/{category}` | CategoryController@destroy | yes | Blogs.vue |
| GET | `/prices` | PriceController@index | no (`withoutMiddleware`) | Master, Home, FrontBeats, Beats, TermsConditions |
| GET | `/basic` | PriceController@primary | no (`withoutMiddleware`) | same as above |
| POST | `/uprice/{price}` | PriceController@update | yes | Beats.vue |
| POST | `/addBlog` | BlogController@store | yes | Blogs.vue |
| GET | `/getBlogs` | BlogController@index | no (`withoutMiddleware`) | Home.vue |
| GET | `/adminBlogs` | BlogController@indexAdmin | no (`withoutMiddleware`) | Blogs.vue, FrontBlogs.vue |
| GET | `/getBlog/{blog}` | BlogController@show | no (`withoutMiddleware`) | Blog.vue, FrontBlog.vue |
| POST | `/updateBlog/{blog}` | BlogController@update | yes | Blog.vue |
| DELETE | `/deleteBlog/{blog}` | BlogController@destroy | yes | Blog.vue |
| POST | `/addDrumkit` | DrumkitController@store | yes | Drumkits.vue |
| GET | `/frontDrumkits` | DrumkitController@getFrontKits | no (`withoutMiddleware`) | Home.vue, FrontDrumkits.vue |
| GET | `/downloadDrumkit/{drumkit}` | DrumkitController@download | no (`withoutMiddleware`) | FrontDrumkit.vue |
| GET | `/getDrumkits` | DrumkitController@index | yes | Drumkits.vue |
| GET | `/getDrumkit/{drumkit}` | DrumkitController@show | no (`withoutMiddleware`) | Drumkit.vue, FrontDrumkit.vue |
| POST | `/updateDrumkit/{drumkit}` | DrumkitController@update | yes | Drumkit.vue |
| DELETE | `/deleteDrumkit/{drumkit}` | DrumkitController@destroy | yes | Drumkit.vue |
| POST | `/addBeat` | BeatController@store | yes | Beats.vue |
| GET | `/frontBeats` | BeatController@getFrontBeats | no (`withoutMiddleware`) | Home.vue, FrontBeats.vue |
| GET | `/downloadBeat/{beat}` | BeatController@download | no (`withoutMiddleware`) | not referenced by the SPA |
| GET | `/getBeats` | BeatController@index | yes | Beats.vue |
| GET | `/getBeat/{beat}` | BeatController@show | no (`withoutMiddleware`) | Beat.vue |
| POST | `/updateBeat/{beat}` | BeatController@update | yes | Beat.vue |
| DELETE | `/deleteBeat/{beat}` | BeatController@destroy | yes | Beat.vue |
| POST | `/addGallery` | GalleryController@store | yes | Gallery.vue |
| GET | `/getGallery` | GalleryController@index | no (`withoutMiddleware`) | Home.vue, Gallery.vue |
| DELETE | `/deleteGallery/{gallery}` | GalleryController@destroy | yes | Gallery.vue |
| GET | `/{any}` | HomeController@index -> `home` | yes | admin SPA shell |

### 2.5 Guest catch-all

| Method | URI | Handler | Middleware | Consumer |
|---|---|---|---|---|
| GET | `/{any}` | Closure -> `welcome` | guest | public SPA shell |

### 2.6 API (`routes/api.php`, prefix `/api`)

| Method | URI | Handler | Middleware | Consumer |
|---|---|---|---|---|
| GET | `/api/user` | Closure -> auth user | `auth` (web session, not `auth:api`) | unused |

## 3. SPA routes (`resources/js/routes.js`)

`entry*` = public shell for guests, admin shell for logged-in users (catch-all behaviour).

| Path | Name | Component | Auth | Shell | Backend calls |
|---|---|---|---|---|---|
| `/` | — | Home | no | entry | `/prices`, `/basic`, `/frontBeats`, `/getBlogs`, `/getGallery`, `/frontDrumkits`, `POST /contact`, `POST /subscribe` |
| `/donate` | — | Donate | no | entry* | `/stkpush` + PayPal SDK |
| `/info` | — | Info | no | entry* | — |
| `/checkout` | — | Checkout | no | entry* | — (cart from Vuex/localStorage) |
| `/terms-and-conditions` | — | TermsConditions | no | entry* | `/prices`, `/basic` |
| `/newsletter/:id/cancel/:mail` | — | CancelNews | no | entry* | — (opt-out is cosmetic) |
| `/tracks` | `allTracks` | FrontBeats | no | entry* | `/prices`, `/basic`, `/frontBeats` |
| `/soundkits` | `allDrumkits` | FrontDrumkits | no | entry* | `/frontDrumkits` |
| `/drumkit/show/:id/:title` | `drumkitView` | FrontDrumkit | no | entry* | `/getDrumkit/{id}`, `/downloadDrumkit/{id}` |
| `/blog-posts` | `frontBlogs` | FrontBlogs | no | entry* | `/adminBlogs` |
| `/blogpost/:id/:title` | `blogPost` | FrontBlog | no | entry* | `/getBlog/{id}` |
| `/home` | — | Dashboard | yes | master | `/adminstats` |
| `/beats` | — | Beats | yes | master | `/getBeats`, `/prices`, `/basic`, `POST /addBeat`, `POST /uprice/{id}` |
| `/beat/:id/:title` | `viewBeat` | Beat | yes | master | `/getBeat/{id}`, `POST /updateBeat/{id}`, `DELETE /deleteBeat/{id}` |
| `/drumkits` | — | Drumkits | yes | master | `/getDrumkits`, `POST /addDrumkit` |
| `/drumkit/:id/:title` | `viewDrumkit` | Drumkit | yes | master | `/getDrumkit/{id}`, `POST /updateDrumkit/{id}`, `DELETE /deleteDrumkit/{id}` |
| `/blogs` | — | Blogs | yes | master | `/adminBlogs`, `/categories`, `POST /category`, `DELETE /category/{id}`, `POST /addBlog` |
| `/blog/:id/:title` | `blog` | Blog | yes | master | `/getBlog/{id}`, `POST /updateBlog/{id}`, `DELETE /deleteBlog/{id}` |
| `/gallery` | — | Gallery | yes | master | `/getGallery`, `POST /addGallery`, `DELETE /deleteGallery/{id}` |
| `*` | — | NotFound | no | entry* | — |

## 4. Props and data contracts

### 4.1 Blade -> root component

| Shell | Root component | Props | Value |
|---|---|---|---|
| `welcome.blade.php` | `<entry>` | none | — |
| `home.blade.php` | `<master>` | `user` | `Auth::user()` serialised: `id, name, email, email_verified_at, access, created_at, updated_at` (`password`, `remember_token` hidden) |

`Master.vue` consumes `user` to:
- render `AdminNav :username="user.name"`,
- commit `setLoggedUser` to Vuex,
- write `localStorage.isLoggedIn` and `localStorage.LoggedInAs` (the client-side auth guard),
- read `meta[name="csrf-token"]` into Vuex.

### 4.2 Declared component props

| Component | Prop | Type | Passed by | Used for |
|---|---|---|---|---|
| `Master.vue` | `user` | Object | Blade (`home.blade.php`) | Vuex, localStorage, `AdminNav` |
| `AdminNav.vue` | `username` | String | `Master.vue` | Display only |
| `Share.vue` | `title` | String | `FrontBlog.vue`, `FrontDrumkit.vue` | Facebook share URL |
| `Share.vue` | `summary` | String | same | Declared but never read |
| `Share.vue` | `image` | String | same | Facebook share URL |
| `Share.vue` | `shared` | String | same (`"Blog"` / `"Drumkit"`) | Modal title and toast text |
| `SimplePlayer.vue` | `music` | Object | `Beat.vue`, `Drumkit.vue` | Only `music.title` in the template; audio comes from Vuex `getSong.sample` |

Notes:
- `Home.vue` imports `Share` but never renders it (dead import).
- `Share.vue` computes `shareFacebook` from `this.content`, which is not a prop
  (should be `summary`), so the Facebook summary is always `undefined`.
- `SimplePlayer.vue` uses a module-level `Audio` instance shared by every mount.

### 4.3 Route params (router "props")

No page declares `props: true`; params are read directly from `$route.params`.

| Component | Route | Params | Actually used |
|---|---|---|---|
| `Beat.vue` | `/beat/:id/:title` | `id`, `title` | `id` |
| `Blog.vue` | `/blog/:id/:title` | `id`, `title` | `id` |
| `Drumkit.vue` | `/drumkit/:id/:title` | `id`, `title` | `id` |
| `FrontBlog.vue` | `/blogpost/:id/:title` | `id`, `title` | `id` |
| `FrontDrumkit.vue` | `/drumkit/show/:id/:title` | `id`, `title` | `id` |
| `CancelNews.vue` | `/newsletter/:id/cancel/:mail` | `id`, `mail` | `mail` |
| All other pages | — | none | — |

`:title` is decorative (SEO-friendly URL) and never read by any component.

### 4.4 Vuex contract (`resources/js/store.js`)

State: `readBlog`, `currDrumkit`, `currBeat`, `csrftoken`, `isPlayerMax`,
`loggedUser`, `PlayerSeen`, `currentSong`, `beats`, `drumkits`, `beatcart`,
`kitcart`, `basicPrice`, `beatLicenses`.

| Getter | Returns | Consumed by |
|---|---|---|
| `getBeatLicenses` | `beatLicenses` (`prices` rows) | Beats, Beat, Checkout, Navbar, FrontBeats, TermsConditions |
| `getBasicPrice` | `basicPrice[0]` | Home, Beats, FrontBeats, Navbar |
| `getBeatCart` / `getKitCart` | cart arrays (localStorage-backed) | Navbar, Checkout, Home, FrontDrumkit |
| `getCSRFTOKEN` | `csrftoken` | (unused) |
| `getPlayerState` / `getPlayerVisibility` | player flags | MusicPlayer, Footer, pages that start playback |
| `getLoggedUser` | `loggedUser` | (unused) |
| `getSong` | `currentSong` | MusicPlayer, SimplePlayer |
| `getBeats` / `getKits` | cached lists | Home |
| `getReadBlog` / `getCurrBeat` / `getCurrDrumkit` | detail caches | detail pages |

Mutations: `setPurchaseLicense`, `setBasicLicense`, `setLicenses`, `setBeatCart`,
`setKitCart`, `setCSRF`, `setPlayerState`, `setLoggedUser`, `setSong`,
`setPlayerVisibility`, `setReadBlog`, `setViewDrumkit`, `setViewBeat`,
`setBeats`, `setKits`.

Bugs in the store:
- `setKits` assigns to `state.beats` instead of `state.drumkits`.
- The `actions` block references undefined identifiers (`token`, `newPlayerState`,
  `blog`) and is never dispatched.

Persistence: `readBlog`, `viewDrumkit`, `viewBeat`, `beatCart`, `kitCart` are
hydrated from `localStorage` at store creation; `isLoggedIn` / `LoggedInAs`
are written by `Master.vue` and read by the router guard in `app.js`.

### 4.5 API response envelopes

| Shape | Endpoints |
|---|---|
| Paginated resource `{ data: [...], links: {...}, meta: {...} }` | `/frontBeats`, `/getBeats`, `/getBlogs`, `/adminBlogs`, `/frontDrumkits`, `/getDrumkits`, `/getGallery` |
| Single resource `{ data: {...} }` | `/getBeat/{id}`, `/getBlog/{id}`, `/getDrumkit/{id}` |
| Plain array | `/prices`, `/basic`, `/categories` |
| Plain object | `/adminstats` -> `{ beats: n, kits: n }` |
| User object | `/user`, `/api/user` |
| Plain text | all mutation endpoints (e.g. `"Beat Created"`, `"Blog Updated!"`) |

Resource fields:

| Resource | Fields |
|---|---|
| `BeatsResource` | `id, title, tags, bpmkey, cover, sample, isPaid, Purchase ("BSC")` |
| `BlogsResource` | `id, title, content, image, reflink, created_at, category` (from `type`) |
| `DrumkitsResource` | `id, title, type, about, image, sample, price, dprice, isFree` |
| `GalleryResource` | `id, img_url, name` |

Images/audio are absolute URLs built with `asset('/storage/...')`.

### 4.6 Per-page data map

| Page | Params | Store in | Calls | Receives |
|---|---|---|---|---|
| `Home` | — | `setLicenses`, `setBasicLicense`, `setBeats`, `setKits`, `setBeatCart`, `setKitCart`, `setSong` | `/prices`, `/basic`, `/frontBeats`, `/getBlogs`, `/getGallery`, `/frontDrumkits`, `POST /contact`, `POST /subscribe` | 4 paginators + price arrays |
| `Beats` | — | `setLicenses`, `setBasicLicense`, `setViewBeat` | `/getBeats`, `/prices`, `/basic`, `/addBeat`, `/uprice/{id}` | beat paginator, price arrays |
| `Beat` | `id` | `setViewBeat`, `setSong`, `setPlayerState` | `/getBeat/{id}`, `/updateBeat/{id}`, `/deleteBeat/{id}` | single beat |
| `Drumkits` | — | `setViewDrumkit` | `/getDrumkits`, `/addDrumkit` | kit paginator |
| `Drumkit` | `id` | `setViewDrumkit`, `setSong` | `/getDrumkit/{id}`, `/updateDrumkit/{id}`, `/deleteDrumkit/{id}` | single kit |
| `Blogs` | — | `setReadBlog` | `/adminBlogs`, `/categories`, `POST /category`, `DELETE /category/{id}`, `/addBlog` | blog paginator + category array |
| `Blog` | `id` | `setReadBlog` | `/getBlog/{id}`, `/updateBlog/{id}`, `/deleteBlog/{id}` | single post |
| `Gallery` | — | — | `/getGallery`, `/addGallery`, `/deleteGallery/{id}` | image paginator |
| `FrontBeats` | — | `setLicenses`, `setBasicLicense`, `setViewBeat`, `setSong` | `/frontBeats`, `/prices`, `/basic` | beat paginator + price arrays |
| `FrontDrumkits` | — | `setViewDrumkit` | `/frontDrumkits` | kit paginator |
| `FrontDrumkit` | `id` | `setViewDrumkit`, `setKitCart`, `setSong` | `/getDrumkit/{id}`, `/downloadDrumkit/{id}` | single kit |
| `FrontBlogs` | — | `setReadBlog` | `/adminBlogs` | blog paginator (admin endpoint) |
| `FrontBlog` | `id` | `setReadBlog` | `/getBlog/{id}` | single post |
| `Dashboard` | — | — | `/adminstats` | `{beats, kits}` |
| `Donate` | — | — | `/stkpush` | M-Pesa response + PayPal SDK |
| `Checkout` | — | reads carts | — | Vuex only |
| `TermsConditions` | — | `setLicenses`, `setBasicLicense` | `/prices`, `/basic` | price arrays |
| `Info`, `CancelNews`, `NotFound` | — | — | — | static |

## 5. Component inventory

| Component | Role | Notes |
|---|---|---|
| `Main.vue` (`<entry>`) | Public layout | Navbar, PreLoader, router-view, Footer, MusicPlayer |
| `Master.vue` (`<master>`) | Admin layout | AdminSidebar, AdminNav, router-view; loads `/prices` + `/basic` on mount |
| `PreLoader.vue` | Public shell | Splash screen |
| `Navbar.vue`, `Footer.vue` | Public shell | Navigation / footer |
| `MusicPlayer.vue` | Public shell | Global player, Vuex-backed |
| `AdminSidebar.vue`, `AdminNav.vue` | Admin shell | Sidebar posts `/logout` |
| `Share.vue` | Shared | Used by FrontBlog, FrontDrumkit (imported unused by Home) |
| `SimplePlayer.vue` | Shared | Used by Beat, Drumkit |
| `Home.vue` | Page | Landing: beats, blogs, gallery, kits, contact, newsletter |
| `FrontBeats.vue`, `FrontDrumkits.vue`, `FrontBlogs.vue` | Public pages | `/tracks`, `/soundkits`, `/blog-posts` |
| `FrontBlog.vue`, `FrontDrumkit.vue` | Public detail | `/blogpost/...`, `/drumkit/show/...` |
| `Beats.vue`, `Beat.vue` | Admin | Beat list / editor |
| `Drumkits.vue`, `Drumkit.vue` | Admin | Kit list / editor |
| `Blogs.vue`, `Blog.vue` | Admin | Blog list / editor, category management |
| `Gallery.vue` | Admin | Gallery upload / delete |
| `Dashboard.vue` | Admin | Stats; only SFC without scoped CSS |
| `Donate.vue` | Page | M-Pesa STK push + PayPal modal |
| `Checkout.vue` | Page | Renders Vuex cart; no payment step |
| `Info.vue`, `TermsConditions.vue`, `CancelNews.vue`, `NotFound.vue` | Page | Static / misc |

## 6. Blade layouts and views

| File | Role | Loads / mounts |
|---|---|---|
| `welcome.blade.php` | Public SPA shell | `css/app.css`, `js/app.js`; `<entry>` in `#app`; no CSRF meta |
| `home.blade.php` | Admin SPA shell | `@extends layouts.master`; `<master :user="{{ Auth::user() }}">` |
| `guest.blade.php` | Duplicate of `home.blade.php` | Identical content; appears unused |
| `layouts/app.blade.php` | Auth pages | CSRF meta, Nunito, `app.js` (defer), `app.css` |
| `layouts/master.blade.php` | Admin shell | CSRF meta, `app.js` (defer), `app.css`, ElaAdmin CSS |
| `layouts/mail.blade.php` | Email layout | Used by `mails/*` |
| `auth/login|register|verify|passwords/*` | Laravel auth scaffold | Extend `layouts.app` |
| `mails/contact/{forward,received}` | Transactional email | Contact notifications |
| `mails/newsletter/{new-beat,new-blog,new-kit,subscribed}` | Newsletter email | — |
| `partials/navbar.blade.php` | Blade navbar with `@guest` | Orphaned (never included) |

## 7. Database models and schema

There are no Eloquent relationships (`belongsTo` / `hasMany`) anywhere.
Everything is joined manually by id or by denormalised strings.

| Model | Table | Mass assignment | Routed |
|---|---|---|---|
| `User` | `users` | `fillable: name, email, password` | auth only |
| `Beat` | `beats` | `guarded: []` | yes |
| `Drumkit` | `drumkits` | `guarded: []` | yes |
| `Blog` | `blogs` | `guarded: []` | yes |
| `Gallery` | `galleries` | none declared (default `guarded: ['*']`) | yes |
| `Category` | `categories` | `fillable: name` | yes |
| `Price` | `prices` | `fillable: amount` | yes |
| `Contact` | `contacts` | `guarded: []` | yes |
| `Newsletter` | `newsletters` | `fillable: email, nid` | yes |
| `MpesaDonation` | `mpesa_donations` | `guarded: []` | no |
| `Order` | `orders` | none declared | no |
| `PurchaseItem` | `purchase_items` | none declared | no |
| `RejectFile` | `reject_files` | none declared | no |

### 7.1 `users`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `name` | string | |
| `email` | string unique | |
| `email_verified_at` | timestamp nullable | cast to datetime |
| `password` | string | hidden |
| `access` | string | role flag; router guard compares `access == 0` |
| `remember_token` | string nullable | hidden |
| `created_at`, `updated_at` | timestamps | |

### 7.2 `beats`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `title` | string | |
| `cover` | string | filename under `storage/beats/covers` |
| `sample` | string | filename under `storage/beats/samples` |
| `bpmkey` | string | BPM + key, free text |
| `basic`, `premium`, `unlimited` | string | license codes, not prices |
| `tags` | string | comma-separated |
| `ispaid` | boolean default true | exposed as `isPaid` |
| `created_at`, `updated_at` | timestamps | |

### 7.3 `drumkits`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `title` | string | |
| `about` | longText | |
| `image` | string | filename under `storage/drumkits/covers` |
| `drumlink` | string | external delivery link |
| `sample` | string | filename under `storage/drumkits/samples` |
| `type` | string | |
| `price` | double(5,2) | `0` means free |
| `created_at`, `updated_at` | timestamps | |

### 7.4 `blogs`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `title` | string | |
| `type` | string | category name (no FK to `categories`) |
| `reflink` | string default `''` | |
| `content` | longText | HTML from `vue2-editor` |
| `image` | string | filename under `storage/blogs` |
| `created_at`, `updated_at` | timestamps | |

### 7.5 `galleries`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `image` | string | filename under `storage/gallery` |
| `created_at`, `updated_at` | timestamps | |

### 7.6 `categories`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `name` | string | upper-cased by `Blogs.vue` before POST |
| `created_at`, `updated_at` | timestamps | |

### 7.7 `prices`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `name` | string | |
| `code` | string | `BSC`, `PRE`, `UNL` used by the UI |
| `amount` | string | numeric value stored as text |
| `created_at`, `updated_at` | timestamps | |

### 7.8 `contacts`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `created_at`, `updated_at` | timestamps | declared before the payload columns |
| `name` | string | |
| `email` | string | |
| `subject` | string | |
| `message` | longText | |

### 7.9 `newsletters`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `email` | string | unique enforced by validation, not by the schema |
| `nid` | string | random 14-char opt-out id |
| `created_at`, `updated_at` | timestamps | |

### 7.10 `orders` (no routes)

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `ref_no` | string | |
| `customer` | string | |
| `net_paid` | string | |
| `created_at`, `updated_at` | timestamps | |

### 7.11 `purchase_items` (no routes)

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `name` | string | |
| `type` | string | |
| `order_ref` | string | logical link to `orders.ref_no`, no FK |
| `price` | string | |
| `created_at`, `updated_at` | timestamps | |

### 7.12 `mpesa_donations` (no routes)

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `transaction_type` | string | |
| `trans_id` | string | |
| `trans_time` | string | |
| `trans_amount` | decimal(8,2) | |
| `business_short_code` | string | |
| `bill_ref_number` | string | |
| `org_account_balance` | decimal(8,2) | |
| `msisdn` | string | |
| `first_name`, `middle_name`, `last_name` | string | |
| `created_at`, `updated_at` | timestamps | |

### 7.13 `reject_files` (no routes)

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `url` | string | |
| `created_at`, `updated_at` | timestamps | |

### 7.14 Framework tables

| Table | Columns |
|---|---|
| `password_resets` | `email` (index), `token`, `created_at` |
| `failed_jobs` | `id`, `connection`, `queue`, `payload`, `exception`, `failed_at` |

### 7.15 Schema quirks

- No foreign keys anywhere; `blogs.type` duplicates `categories.name` and
  `purchase_items.order_ref` duplicates `orders.ref_no`.
- `prices.amount`, `orders.net_paid`, `purchase_items.price` are strings.
- `Gallery`, `Order` and `PurchaseItem` rely on the default `$guarded = ['*']`,
  so `create()` / `update()` would throw; `GalleryController` avoids it with
  `new Gallery()` + `save()`.
- `newsletters.email` is not unique at the database level, only via validation.

## 8. Styling and assets

- `resources/sass/app.scss` — 2,294 lines, compiled to `public/css/app.css` (20,445 lines).
- Imports: Google Fonts (Nunito, Raleway, Roboto Slab, Poppins), Bootstrap 4
  (min + regular, duplicated), themify-icons, FontAwesome 5 Free, `form-assets`
  (main.css, util.css, FA 4.7, animate.css, Linearicons).
- `resources/sass/_variables.scss` — Bootstrap variable overrides.
- `public/ElaAdmin/` — admin theme (style.css, cs-skin-elastic.css, chosen,
  data-table, gmap, fonts).
- `public/css/{app.css, style.css, cs-skin-elastic.css}` and `public/js/app.js`
  (84,887 lines) are committed build output.
- Theme: `#111111` black, `#ff4500` orangered, white; breakpoints at 800px,
  760px and 523px.
- 29 of 30 SFCs use `<style scoped>`; `Dashboard.vue` has no styles.
- Frontend deps: bootstrap 4.4, materialize-css 1.0-rc2, sweetalert2 10,
  vue2-editor, vue-clipboards, @fortawesome/free 5.15, axios 0.19.
- Build: `webpack.mix.js` runs
  `mix.js('resources/js/app.js','public/js').sass('resources/sass/app.scss','public/css')`
  — no versioning, no vendor extraction.

## 9. Observations

1. **Shell chosen by session, not path.** Any unmatched URL returns the admin
   shell when logged in, so `/tracks`, `/soundkits`, `/blogpost/...` render
   inside admin chrome. Only `/` escapes it.
2. **`/adminBlogs` is public** while `/getBeats` and `/getDrumkits` require auth;
   `FrontBlogs.vue` (public page) calls the admin listing endpoint.
3. **M-Pesa GET endpoints are unauthenticated** (`/stkpush`, `/reverse`,
   `/balance`, `/registerurl`); callbacks have no signature or IP check;
   `stkpush` hardcodes amount `1` and an ngrok callback.
4. **Soft 404s** — the catch-all always returns 200.
5. **CSRF is implicit** — `bootstrap.js` has the header wiring commented out and
   `welcome.blade.php` has no meta tag; it works only via the `XSRF-TOKEN` cookie.
6. **Dead code** — controllers with no routes: GuestController, OrderController,
   PurchaseItemController, MpesaDonationController, RejectFilesController (plus
   their tables).
7. **Leftovers** — `/mailtest`, duplicate `guest.blade.php`, orphaned
   `partials/navbar.blade.php`, unused `helpers/PayPal.js` (Donate.vue inlines
   its own PayPal logic), unused `Share` import in `Home.vue`.
8. **Incomplete features** — `CancelNews` opt-out performs no request;
   `Checkout` has no payment step; Vuex `actions` are broken and unused.
9. **Store bug** — `setKits` writes to `state.beats`.
