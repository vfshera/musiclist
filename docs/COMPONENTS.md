# Components

Inventory of every Vue 2 single-file component, its Nuxt 4 target, and the
changes required. Effort is relative: **S** under an hour, **M** half a day,
**L** a day or more.

## Summary

| # | Old component | New location | Effort |
|---|---|---|---|
| 1 | `Main.vue` | `app/layouts/default.vue` | S |
| 2 | `Master.vue` | `app/layouts/admin.vue` | S |
| 3 | `PreLoader.vue` | `app/spa-loading-template.html` | S |
| 4 | `Navbar.vue` | `app/components/AppNavbar.vue` + `CartModal.vue` | M |
| 5 | `Footer.vue` | `app/components/AppFooter.vue` | S |
| 6 | `AdminNav.vue` | `app/components/AdminNav.vue` | S |
| 7 | `AdminSidebar.vue` | `app/components/AdminSidebar.vue` | S |
| 8 | `Home.vue` | `app/pages/index.vue` + section components | L |
| 9 | `FrontBeats.vue` | `app/pages/tracks.vue` + `TrackCard.vue` | M |
| 10 | `FrontDrumkits.vue` | `app/pages/soundkits.vue` + `DrumkitCard.vue` | M |
| 11 | `FrontDrumkit.vue` | `app/pages/drumkit/show/[id]/[title].vue` | M |
| 12 | `FrontBlogs.vue` | `app/pages/blog-posts.vue` + `BlogCard.vue` | S |
| 13 | `FrontBlog.vue` | `app/pages/blogpost/[id]/[title].vue` | S |
| 14 | `Donate.vue` | `app/pages/donate.vue` | M |
| 15 | `Info.vue` | `app/pages/info.vue` | S |
| 16 | `Checkout.vue` | `app/pages/checkout.vue` | S |
| 17 | `TermsConditions.vue` | `app/pages/terms-and-conditions.vue` | M |
| 18 | `CancelNews.vue` | `app/pages/newsletter/[id]/cancel/[mail].vue` | S |
| 19 | `NotFound.vue` | `app/error.vue` | S |
| 20 | `Dashboard.vue` | `app/pages/admin/index.vue` | S |
| 21 | `Beats.vue` | `app/pages/admin/beats/index.vue` | L |
| 22 | `Beat.vue` | `app/pages/admin/beats/[id]/[title].vue` | L |
| 23 | `Drumkits.vue` | `app/pages/admin/drumkits/index.vue` | M |
| 24 | `Drumkit.vue` | `app/pages/admin/drumkits/[id]/[title].vue` | L |
| 25 | `Blogs.vue` | `app/pages/admin/blogs/index.vue` | L |
| 26 | `Blog.vue` | `app/pages/admin/blogs/[id]/[title].vue` | M |
| 27 | `Gallery.vue` | `app/pages/admin/gallery.vue` | M |
| 28 | `SimplePlayer.vue` | `app/components/SimplePlayer.vue` | M |
| 29 | `MusicPlayer.vue` | `app/components/MusicPlayer.vue` | L |
| 30 | `Share.vue` | `app/components/ShareModal.vue` | S |

## Shell

### `Main.vue` → `app/layouts/default.vue`

Old: `Navbar`, `PreLoader`, `router-view`, `Footer`, `MusicPlayer`.

New:

```vue
<template>
  <div>
    <AppNavbar />
    <main>
      <slot />
    </main>
    <AppFooter />
    <MusicPlayer />
  </div>
</template>
```

- `PreLoader` is removed; the initial loader is
  `app/spa-loading-template.html`.
- The old app chose the public or admin shell by session. The new app chooses by
  route, so public pages always use the public shell even when an admin is
  logged in. This is intentional.
- No props, no data.

### `Master.vue` → `app/layouts/admin.vue`

Old: `AdminSidebar`, `AdminNav`, `router-view`, footer. It received `user` as a
prop from Blade, read the CSRF meta tag, wrote `isLoggedIn` and `LoggedInAs` to
`localStorage`, and loaded prices.

New:

```vue
<script setup lang="ts">
const auth = useAuthStore()
useHead({
  link: [
    { rel: 'stylesheet', href: '/ElaAdmin/css/cs-skin-elastic.css' },
    { rel: 'stylesheet', href: '/ElaAdmin/css/style.css' },
  ],
})
</script>
```

- User comes from `auth.user`.
- No CSRF meta, no localStorage writes; `auth.login()` owns the session.
- Prices move to the catalog store, loaded on demand.
- The footer year uses `new Date().getFullYear()`.

### `PreLoader.vue` → `app/spa-loading-template.html`

The old component hides itself on `document.readyState === 'complete'`. Nuxt
replaces the template when the app mounts, so no script is needed.

Port the markup and the `logoBreath` / `bgBreath` keyframes into the template.
The logo is `/storage/site-img/logo.svg`.

### `Navbar.vue` → `AppNavbar.vue` + `CartModal.vue`

Old responsibilities:

- Fixed navbar with anchor links (`/#hero`, `/#beats`, `/#drumkits`,
  `/#front-blogs`, `/#gallery`, `/#contact`), Donate, cart.
- Mini cart modal with beat and kit items, remove buttons, license select,
  checkout.
- Logo swaps to `adminlogo.png` on hover.
- Mobile collapse handled by Bootstrap JS.

New:

- `AppNavbar` owns the mobile menu state and anchor links.
- `CartModal` owns the cart list. `v-model:open`.
- `useCartStore` owns `beats`, `kits`, `count`, `addBeat`, `addKit`,
  `removeBeat`, `removeKit`, `setLicense`, `clear`.
- `usePlayerStore` is not used here.
- Logo hover is a `@mouseenter` / `@mouseleave` on the logo image.
- Use `NuxtLink` for `/donate` and `/checkout`.
- Anchor links use `useRouter().push('/#beats')` or plain `<a href="/#beats">`.
  With SPA navigation, plain anchors trigger a full reload; use `NuxtLink` with
  a hash or a `scrollToSection()` helper.

Bugs to fix:

- `$('miniCartModal')` is missing `#`; the modal never closes via that call.
- `JSON.stringify(...this.$store.getters.getBeatCart)` spreads the array into
  the arguments of `JSON.stringify`, so only the first item is saved. Same for
  kits.
- `setPurchaseLicense` removes and re-adds the item, which reorders the cart.
  Use a direct `item.Purchase = code` through a store action.
- `localStorage` writes are duplicated in several methods. Keep them in the
  store.

### `Footer.vue` → `AppFooter.vue`

Old: inline SVG logo, brand, links, copyright, `with-player` class from the
player store.

New:

- `usePlayerStore().isVisible` replaces `getPlayerState` for the class.
- `new Date().getFullYear()` in a computed.
- Keep the inline SVG exactly as-is for visual parity.
- Footer links use `NuxtLink` where they point to routes; external links stay
  `<a>`.

### `AdminNav.vue` → `AdminNav.vue`

Old prop: `username: string`. The template used `this.username` inside a
template expression, which Vue 2 tolerated but is wrong style.

New:

```ts
defineProps<{ username: string }>()
```

- Logo path changes from `/storage/site-img/adminlogo.png` to
  `/storage/site-img/adminlogo.svg` (the PNG is not in the repo).
- No data, no lifecycle.

### `AdminSidebar.vue` → `AdminSidebar.vue`

Old: links to `/home`, `/blogs`, `/gallery`, `/drumkits`, `/beats`, `/info`;
logout posts to `/logout` with axios and then hard-navigates to `/`.

New:

- `NuxtLink` with `active-class="selected-menu"` or a computed `isActive`.
- Admin links use the `/admin` prefix: `/admin`, `/admin/blogs`,
  `/admin/gallery`, `/admin/drumkits`, and `/admin/beats`.
- `useAuthStore().logout()` clears the session and navigates to `/`.
- No hidden form, no axios.
- The `/info` link opens the public info page, which uses the `default` layout.
  This is a visible change from the old session-based shell. Keep the link for
  parity; it is documentation, not an admin tool.

## Public pages

### `Home.vue` → `app/pages/index.vue`

Sections: hero, beats, drumkits, blog, gallery, bio, newsletter, contact.

Data:

- `getFrontBeats(1)` → first 8 beats.
- `getFrontDrumkits(1)` → first 12 kits.
- `getBlogs(1)` → first 4 blogs.
- `getGallery(1)` → first 8 images.
- `getPrices()` and `getBasicPrice()`.

New structure:

```
app/pages/index.vue
app/components/home/HomeHero.vue
app/components/home/HomeBeats.vue
app/components/home/HomeDrumkits.vue
app/components/home/HomeBlogs.vue
app/components/home/HomeGallery.vue
app/components/home/HomeBio.vue
app/components/home/HomeNewsletter.vue
app/components/home/HomeContact.vue
```

Use one `useAsyncData` with `Promise.all` for the four lists, plus a separate
one for prices. The page passes data down; section components emit
`play`, `add-to-cart`, `view`.

Bugs to fix:

- `sendMsg()` references `contact.name` without `this`, so the contact form
  throws a `ReferenceError`. Bind a reactive `contact` object and validate with
  a small schema.
- `checkDrumkit()` calls `this.downloadKit(this.drumkit.id)` but neither
  `downloadKit` nor `this.drumkit` exists. Use the drumkit argument and the
  repository download function.
- `addToCart()` uses `JSON.stringify(...array)`; only the first item is saved.
  The cart store fixes this.
- `getBasicPrice.amount` is read before prices load. Guard with
  `basicPrice?.amount`.
- `expandSignUp()` manipulates `.c-form`, `.c-formContainer`, and
  `.c-form__toggle` directly. Replace with a `newsletterOpen` ref and CSS
  classes.
- `sanitizeText()` always appends `...` even for short strings. Use a computed
  helper that only truncates when needed.

`Share` is used on Home for the share modal; replace it with `ShareModal`.

### `FrontBeats.vue` → `app/pages/tracks.vue`

Old: search, pagination, play button, "view" button to the admin beat page,
price display, prices loaded into Vuex.

New:

- `TrackCard.vue`: cover, title, tags, BPM/key, price, play, view.
- `PaginationControls.vue`.
- `SearchInput.vue`.
- `usePlayerStore().play({ title, cover, sample })`.
- `useCatalogStore()` for prices, or fetch `getBasicPrice()` in the page.

Bugs to fix:

- Mobile markup uses `track.license`, which does not exist. Use
  `basicPrice?.amount`.
- Desktop uses `$store.getters.getBasicPrice.amount` before load. Guard it.
- The "view" button navigates to `viewBeat`, which is admin-only. For a guest,
  the auth middleware redirects to `/login`. Keep the behavior for parity, or
  hide the button for non-admins. Recommended: hide it for guests and keep the
  play button as the primary action.

### `FrontDrumkits.vue` → `app/pages/soundkits.vue`

Old: search, pagination, view detail.

New: `DrumkitCard.vue`, `PaginationControls.vue`, `SearchInput.vue`.

- Card shows image, title, type, `dprice`, free badge.
- Click navigates to `drumkitView`.
- No cart action on the list; the old list only links to the detail page.

### `FrontDrumkit.vue` → `app/pages/drumkit/show/[id]/[title].vue`

Old: fetch kit, auto-play sample, download modal, add to cart, share modal.

New:

- `useAsyncData(() => \`drumkit-${id}\`, () => getDrumkit(id))`.
- `usePlayerStore().play({ title: \`${kit.type} - ${kit.title}\`, cover: kit.image, sample: kit.sample })`.
- `useCartStore().addKit(kit)` with duplicate detection.
- `ShareModal` with `v-model:open`.
- `BaseModal` for the download confirmation.
- `useToast()` for "Downloading!", "Kit Added To Cart", "Already in cart".

Bugs to fix:

- `Toast.fire('Downloading!')` passes a string; SweetAlert2 expects an options
  object. Use `toast.success('Downloading!')`.
- `downloadKit()` requests an arraybuffer but never saves it. The mock returns a
  Blob; trigger an `<a download>`.
- `this.drumkit.id` is used in the download call before the record is loaded in
  some paths. Guard with `if (!drumkit.value) return`.
- `modalOpenClose` and the `body.modal-open` cleanup are removed.

### `FrontBlogs.vue` → `app/pages/blog-posts.vue`

Old: fetch `/adminBlogs` (10 per page), search, pagination, view.

New: `BlogCard.vue`, `PaginationControls.vue`, `SearchInput.vue`.

- Keep the 10-per-page behavior. The endpoint name is misleading but the page
  uses it.
- Date formatting: use `Intl.DateTimeFormat` with a fixed locale, not
  `toLocaleString()` without options.
- `sanitizeText()` truncation bug: only append `...` when the text is longer.

### `FrontBlog.vue` → `app/pages/blogpost/[id]/[title].vue`

Old: fetch post, render `v-html`, share modal, back button.

New:

- `useAsyncData` by id.
- `v-html="post.content"` stays. The content is admin-authored HTML. If the
  source ever becomes untrusted, sanitize with DOMPurify.
- `ShareModal`.
- `NuxtLink` back or `router.back()`.
- `useSeoMeta` with the post title and image.

### `Donate.vue` → `app/pages/donate.vue`

Old: amount, PayPal/M-Pesa choice, phone validation (`254[71]xxxxxxxx`),
SweetAlert confirm, `/stkpush` request.

New:

- `DonationForm.vue` with amount, processor, email/phone.
- `useToast()` / `useConfirm()`.
- Mock `donate()` resolves a message; no network.
- Keep the processor cards and the M-Pesa validation.
- PayPal: the old script URL is invalid (`https//`) and `getPayPalLogic()` is
  never called. Do not load the SDK in phase 1. Show the PayPal option with a
  "sandbox not connected" notice, or hide it. Recommended: keep the card but
  make the button show a toast explaining that PayPal is not connected in the
  mock.

Bugs to fix:

- `Swal.fire(...).then(result => { if (result.value) ... })` uses the
  SweetAlert1 API. SweetAlert2 uses `result.isConfirmed`.
- `paypal.Buttons` is referenced without a guard and the SDK is never loaded.

### `Info.vue` → `app/pages/info.vue`

Old: four tabs (Beats, Drumkits, Blog, Gallery), each with upload requirements
and size hints. No API.

New:

- `const activeTab = ref<'beats' | 'drumkits' | 'blog' | 'gallery'>('beats')`.
- Keep the copy and classes.
- Replace `v-show` blocks with a `<component :is>` map or keep `v-show`; both
  are fine.
- The old tab links are `href="#"`; use `<button type="button">`.

### `Checkout.vue` → `app/pages/checkout.vue`

Old: lists beat cart and kit cart, shows `Purchase` and `$price`. No payment
step. `getLicPrice()` only logs.

New:

- `useCartStore()`.
- Empty state when both carts are empty.
- Line items with remove buttons (the old page had none; add them for a working
  UI).
- A "Continue shopping" link and a disabled "Pay" button with a note that
  checkout is not connected in phase 1.
- Keep the two-column layout and the divider.

### `TermsConditions.vue` → `app/pages/terms-and-conditions.vue`

Old: 127 KB of license text, four package cards (Basic, Standard, Premium,
Unlimited) with hardcoded fees, and a preview stage.

New:

- Keep the license text as a content component:
  `app/components/terms/LicenseText.vue`.
- `LicensePackages.vue` renders the four cards from a typed array.
- `LicensePreview.vue` renders the selected stage.
- The page still calls `getPrices()` in the old code but never uses the result.
  Drop the call; the package fees are editorial copy, not the `prices` table.
- `previewStage` is a ref; `navName` is a computed with a guard for `0`.

### `CancelNews.vue` → `app/pages/newsletter/[id]/cancel/[mail].vue`

Old: email prefilled from `$route.params.mail`; two submit buttons; no request.

New:

- `const email = ref(String(route.params.mail ?? ''))`.
- `unsubscribe(email)` mock returns a message.
- "No Code?" becomes a secondary action that shows a toast ("A confirmation
  link would be emailed") instead of submitting the form.
- `id` is unused; keep it in the route for parity.

### `NotFound.vue` → `app/error.vue`

Old: 404 heading, "PAGE NOT FOUND", link home.

New:

- `defineProps<{ error: NuxtError }>()`.
- Keep the `animfour` and `swing` keyframes.
- `clearError({ redirect: '/' })` for the home button.
- Show `error.statusMessage` only when it is not the default "Page Not Found".

## Admin pages

### `Dashboard.vue` → `app/pages/admin/index.vue`

Old: stat cards from `/adminstats`; `getOrders()` is empty.

New:

- `useAsyncData('admin-stats', getStats)`.
- Loading skeletons for the two cards.
- `useSeoMeta({ title: 'ADMIN | Dashboard' })`.
- Remove the empty orders method; add a placeholder card only if the design
  needs it.

### `Beats.vue` → `app/pages/admin/beats/index.vue`

Old: table of beats, add beat modal, add license modal, inline price editing,
search, pagination, delete via detail page, `Fire.$emit('BeatChanged')`.

New:

- `BeatFormModal.vue` for create.
- `LicenseFormModal.vue` for `BSC`/`PRE`/`UNL` amounts.
- `PaginationControls.vue`, `SearchInput.vue`.
- `useAsyncData` keyed by page; call `refresh()` after create, price update, or
  delete.
- Remove `Fire`; no event bus.

Bugs to fix:

- `getBasicPrice` guard.
- FormData sends `tags` as an array; send a comma-joined string.
- The old add form resets `this.tags = []` but the file inputs are not cleared
  reliably. Reset the whole form object and the file refs.
- The license modal updates prices one by one; await all updates before
  refreshing.

### `Beat.vue` → `app/pages/admin/beats/[id]/[title].vue`

Old: detail with `SimplePlayer`, edit modal, delete, license links.

New:

- `BeatAdmin` type.
- `SimplePlayer` controls the global player.
- `BeatFormModal` in edit mode, prefilled with `basic`, `premium`,
  `unlimited`.
- `ConfirmDialog` before delete.
- `useAsyncData` by id; `refresh()` after update.

Bugs to fix:

- The update sends `image`; the controller validates `cover`. Send `cover`.
- `beat.isFree` does not exist; use `!beat.isPaid`.
- `this.$store.commit('setReadBeat', ...)` does not exist. Remove it.
- The license filter uses `getBeatLicenses` from the store; in the new page,
  fetch `getPrices()` directly or use the catalog store.
- `basic`/`premium`/`unlimited` are not in `BeatsResource`; only available in
  mock mode until the resource is extended.

### `Drumkits.vue` → `app/pages/admin/drumkits/index.vue`

Old: table of kits, add modal, search, pagination, `Fire`.

New:

- `DrumkitFormModal.vue`.
- `PaginationControls.vue`, `SearchInput.vue`.
- `refresh()` after create/delete.

Bugs to fix:

- The add form sends `price` as a string; convert with `Number()` and validate
  two decimals.
- `drumlink` is required by the controller but absent from the resource; the
  edit form needs `DrumkitAdmin.drumlink`.

### `Drumkit.vue` → `app/pages/admin/drumkits/[id]/[title].vue`

Old: detail with `SimplePlayer`, edit modal, delete.

New:

- `DrumkitAdmin` type.
- `SimplePlayer` + global player.
- `DrumkitFormModal` in edit mode.
- `ConfirmDialog`.

Bugs to fix:

- `this.$store.commit('setReadDrumkit', ...)` does not exist.
- The update payload uses `this.price` instead of `editedDrumkit.price`.
- The edit form expects `drumlink`, which the resource does not return.
- `cover`/`sample` are URLs in the record but the form expects `File` objects.
  `FileInput` must show the existing URL and only replace it when a new file is
  chosen.
- `deleteDrumkit` reads `this.drumkit.id` after the record may be cleared.
  Capture the id first.

### `Blogs.vue` → `app/pages/admin/blogs/index.vue`

Old: blog table, category modal (add/delete), add blog modal with
`vue2-editor`, search, pagination, `Fire`.

New:

- `BlogFormModal.vue` with TipTap (`RichTextEditor.vue`).
- `CategoryManager.vue` with add/delete.
- `PaginationControls.vue`, `SearchInput.vue`.
- `refresh()` after create/delete; categories refetch after add/delete.
- Remove `Fire`.

Bugs to fix:

- The update path omits `type`; the repository maps `category` to `type`.
- The editor outputs HTML; store it as a string, not a Delta.
- The category list is hardcoded in `catlist` but also fetched from `/categories`.
  Use the fetched list; keep the hardcoded list only as a fallback.

### `Blog.vue` → `app/pages/admin/blogs/[id]/[title].vue`

Old: post detail, edit modal with `vue2-editor`, delete.

New:

- `BlogAdmin` type.
- `RichTextEditor` with the existing HTML.
- `BlogFormModal` in edit mode.
- `ConfirmDialog`.
- `useSeoMeta`.

Bugs to fix:

- The update payload omits `type`; send it.
- `editedBlog = this.post` assigns the same object; editing mutates the
  displayed post before save. Clone with `structuredClone`.
- The image is a URL, but the form expects a File. `FileInput` shows the current
  image and only replaces it on selection.

### `Gallery.vue` → `app/pages/admin/gallery.vue`

Old: grid, upload modal, preview modal, delete, pagination, `Fire`.

New:

- `GalleryTile.vue`, `BaseModal`, `FileInput`, `ConfirmDialog`,
  `PaginationControls`.
- `refresh()` after upload/delete.
- Remove `Fire`.

Bugs to fix:

- The upload input is not reset after a successful upload; `resetgallery()`
  clears the data but not the DOM input. Use a `ref` and set `value = ''`.
- `deleteImg` calls `Fire.$emit` after delete; replace with `refresh()`.
- The preview modal uses `currGal` and a separate delete button; ensure the
  modal closes before refreshing.

## Shared components

### `SimplePlayer.vue` → `SimplePlayer.vue`

Old:

- Prop `music: string`.
- Module-level `const audio = new Audio()`, shared by every instance.
- `document.querySelector` for `.song-progress-bar`, `.seeker`,
  `.current-time`, `.end-time`, `.vol-bg`, `.vol-seeker`, `.play-pause`,
  `.volume-btn`, `.mini-player`.
- `setInterval` never cleared.
- `watch: { $route }` pauses on navigation.

New:

- One global audio element in `usePlayerStore`, or a local `ref<HTMLAudioElement>`
  if the player is truly inline. Recommended: one global player so the detail
  page and the bottom player do not fight.
- `SimplePlayer` renders the inline controls and calls store actions:
  `toggle()`, `seek(seconds)`, `setVolume(0..1)`, `skip(±5)`.
- `onMounted` attaches listeners; `onBeforeUnmount` removes them and clears
  timers.
- `watch(() => props.music, ...)` reloads the source.
- `watch(route.fullPath)` pauses, matching the old behavior.

### `MusicPlayer.vue` → `MusicPlayer.vue`

Old: bottom player with expand/collapse, cover, title, seek, current/end time,
play/pause, ±5s, volume, mute. Uses `document.querySelector` and a module-level
audio element.

New:

- `usePlayerStore` owns `song`, `isPlaying`, `isExpanded`, `isVisible`,
  `currentTime`, `duration`, `volume`, `muted`.
- The component renders from the store; no querySelector.
- `requestAnimationFrame` or a 500 ms interval updates `currentTime`; clear it
  on unmount.
- `player-full` class from `isExpanded`.
- `v-show="isVisible"`.
- Keyboard support: space toggles, arrows seek. Optional but cheap.
- The old `.mini-player` click both pauses and toggles the expanded state; keep
  the collapse behavior, but do not pause on collapse.

### `Share.vue` → `ShareModal.vue`

Old props: `title`, `summary`, `image`, `shared` (all strings).

Old bugs:

- Facebook URL uses `this.content`, which does not exist; use `summary`.
- `sharableLink` reads `window.location.href` in a computed, which is fine in
  SPA mode but should be a `ref` set on open.
- `v-clipboard` is a Vue 2 plugin; replace with `useClipboard()`.

New:

```ts
const props = defineProps<{
  title: string
  summary: string
  image: string
  shared: string
  open: boolean
}>()
const emit = defineEmits<{ 'update:open': [boolean] }>()
```

- Build Twitter, Facebook, WhatsApp URLs from `window.location.href` captured
  when the modal opens.
- Copy uses `navigator.clipboard.writeText` with a fallback.
- Toast on success/failure.
- `BaseModal` handles focus, escape, and backdrop.

## New shared components

| Component | Responsibility |
|---|---|
| `BaseModal.vue` | `Teleport` to body, `v-model:open`, backdrop, escape, focus trap, scroll lock |
| `ConfirmDialog.vue` | Promise-based confirm using SweetAlert2 |
| `PaginationControls.vue` | Prev/next + page numbers from `current_page`/`last_page` |
| `SearchInput.vue` | Search field with focus styling and clear button |
| `FileInput.vue` | Image/audio preview, existing URL, replace-on-select, reset |
| `RichTextEditor.vue` | TipTap wrapper with StarterKit, HTML in/out |
| `TrackCard.vue` | Beat card used on Home and Tracks |
| `DrumkitCard.vue` | Kit card used on Home and Soundkits |
| `BlogCard.vue` | Blog card used on Home and Blog posts |
| `GalleryTile.vue` | Gallery thumbnail + preview trigger |
| `CartModal.vue` | Mini cart contents |
| `ShareModal.vue` | Social share + copy link |
| `EmptyState.vue` | Icon, message, optional action |
| `LoadingSkeleton.vue` | Card/list placeholders |
| `LicensePackages.vue` | Terms page package cards |
| `LicensePreview.vue` | Terms page preview stage |

### `BaseModal` contract

```ts
const open = defineModel<boolean>('open', { required: true })
defineProps<{ title?: string; size?: 'sm' | 'md' | 'lg' }>()
```

- Renders `<Teleport to="body">`.
- `v-if="open"` so content is destroyed on close.
- Closes on backdrop click and `Escape`.
- Locks `document.body` scroll while open.
- Restores focus to the trigger on close.
- Uses the existing `.modal`, `.modal-dialog`, `.modal-content` classes so the
  compiled Bootstrap CSS still applies.
- No jQuery, no `body.modal-open` cleanup.

### Composables

| Composable | Replaces |
|---|---|
| `useToast()` | `window.Toast`, `Toast.fire(...)` |
| `useConfirm()` | `Swal.fire({ showCancelButton: true })` |
| `useClipboard()` | `vue-clipboards` / `v-clipboard` |
| `useSeo()` | `$seohelpers.setSEO()` |
| `usePagination()` | `makePagination()` in five components |
| `useAudioPlayer()` | module-level `new Audio()` and querySelector wiring |

`useToast` keeps the SweetAlert2 mixin configuration from `app.js` (top-end,
3 s, progress bar, pause on hover). `useConfirm` returns
`result.isConfirmed`, not `result.value`.

## Cross-cutting Vue 3 changes

- Every SFC is `<script setup lang="ts">`.
- No Options API, no `this`, no `$store`, no `$router`, no `$route`.
- Props: `defineProps<...>()`; events: `defineEmits<...>()`; two-way:
  `defineModel()`.
- `v-if` and `v-for` are never on the same element.
- `::v-deep` and `/deep/` become `:deep()`.
- `beforeDestroy`/`destroyed` become `onBeforeUnmount`/`onUnmounted`.
- `mounted` becomes `onMounted`.
- Filters become computed properties or functions.
- `Vue.set`/`Vue.delete` become direct assignment or `splice`.
- `window.Fire` is removed. After a mutation, call `refresh()` on the page's
  `useAsyncData`, or update the store directly.
- `window.Swal` and `window.Toast` are removed. Import from
  `~/composables/useToast`.
- `$seohelpers` is removed. Use `useSeoMeta`.
- jQuery and Bootstrap JS are not installed. All modals, dropdowns, and the
  mobile navbar are Vue state.
- `axios` is not installed. Repositories use `$fetch` in real mode and fixtures
  in mock mode.
- `vue2-editor` is replaced by TipTap.
- `vue-clipboards` is replaced by `useClipboard`.

## QA checklist per screen

- Renders at 1440, 1024, 800, 760, and 523 px.
- No horizontal scroll.
- Images have `alt` text; icon-only buttons have `aria-label`.
- Modals close on backdrop, escape, and cancel; focus returns to the trigger.
- Forms show validation errors and disable the submit button while pending.
- Lists show a loading state, an empty state, and an error state.
- Pagination updates the URL and scrolls to the top.
- Search filters the current page and clears correctly.
- Cart add/remove updates the navbar count and survives navigation.
- Player play/pause/seek/volume work from both the inline and bottom players.
- Delete asks for confirmation and refreshes the list.
- Toasts match the old copy where it exists.
- No console errors or Vue warnings.
