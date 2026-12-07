# Migration Tracker

Status of the Laravel/Vue 2 to Nuxt 4 migration.

- Branch: `next`
- Reference commit: `13527be`
- Last updated: 2026-12-07

Legend: `[x]` done, `[ ]` pending.

## Done

### Discovery and documentation

- [x] Inventory Laravel routes, SPA routes, layouts, middleware, and page props.
- [x] Map every legacy component to its target route and Nuxt path.
- [x] Document the database models, resources, and API envelopes.
- [x] Write `docs/ARCHITECTURE.md` for the legacy app.
- [x] Write `docs/NUXT-MIGRATION.md`, `docs/NUXT-ROUTES.md`, `docs/COMPONENTS.md`, `docs/TYPES.md`, and `docs/FIXTURES.md`.
- [x] Register the Nuxt MCP server in `opencode.json`.

### Nuxt foundation

- [x] Scaffold Nuxt 4 in `frontend/` with Vue 3, TypeScript, Pinia, and pnpm.
- [x] Keep SSR enabled for every route, including `/admin`, `/login`, and `/checkout`.
- [x] Configure strict TypeScript, ESLint, and `@nuxt/eslint`.
- [x] Copy the compiled CSS, fonts, and ElaAdmin assets for visual parity.
- [x] Add the custom error page.
- [x] Add `app/`, `server/`, `shared/`, `public/`, and `scripts/` project structure.
- [x] Add `pnpm mock:media` and `pnpm mock:media:force` scripts.

### Data layer

- [x] Define shared TypeScript types for API envelopes, beats, drumkits, blogs, gallery, prices, categories, users, and misc payloads.
- [x] Move the type barrel to `frontend/shared/types.ts` to avoid duplicate auto-import warnings.
- [x] Add typed fixtures: 12 beats, 14 drumkits, 12 blogs, 12 gallery images, 6 categories, 3 prices, 2 users, and dashboard stats.
- [x] Generate 78 local mock assets (covers, WAV samples, gallery images, logos, portrait).
- [x] Build the Nitro BFF in `server/api/` for auth, public reads, admin CRUD, catalog, uploads, and downloads.
- [x] Guard every `/api/admin/**` handler with `requireAdmin()`.
- [x] Add public DTO mappers that strip `basic`/`premium`/`unlimited`, `drumlink`, and `type`.
- [x] Read every screen with `useFetch`; use `$fetch` only for mutations, downloads, login, and logout.
- [x] Replace the auth and catalog Pinia stores with `useUserSession()` and `useCatalog()`.
- [x] Add cookie auth with `nuxt-auth-utils` and add auth hydration guards.
- [x] Preserve legacy route names with `definePageMeta({ name })`.

### Shell and shared UI

- [x] Port the public navbar, footer, and music player.
- [x] Port the admin navigation, sidebar, and ElaAdmin layout.
- [x] Add the cookie-based login page and auth layout.
- [x] Add composables: `useToast`, `useConfirm`, `useClipboard`, `usePagination`, and `useSeo`.
- [x] Add shared components: modals, pagination, search, file input, rich-text editor, cards, gallery tile, cart, share, empty state, and loading skeleton.
- [x] Replace jQuery modals with `BaseModal`.
- [x] Replace `vue-clipboards` with `useClipboard`.
- [x] Replace `vue2-editor` with the TipTap `RichTextEditor`.
- [x] Replace Vuex with Pinia (cart and player only) and axios with `$fetch` wrappers.
- [x] Keep `sweetalert2` for toast and confirmation parity.

### Public pages

- [x] Home page with hero promo, beats table, drumkits, blogs, gallery, bio, newsletter, and contact form.
- [x] Tracks page with search and pagination.
- [x] Soundkits page with search and pagination.
- [x] Blog list and blog detail pages.
- [x] Drumkit detail page with preview, download/cart flow, and share modal.
- [x] Donate page.
- [x] Info/upload-spec page.
- [x] Checkout page with cart summary.
- [x] Terms and conditions page with inline license previews.
- [x] Newsletter opt-out page.
- [x] Mock admin login page.
- [x] Responsive layouts checked at 1440, 1024, 800, 760, and 523 px.

### Admin pages

- [x] Dashboard with stats, orders, and chart cards.
- [x] Beats list and beat detail/edit page.
- [x] Drumkits list and drumkit detail/edit page.
- [x] Blogs list and blog detail/edit page.
- [x] Gallery page with upload modal, preview, and delete confirm.
- [x] Prefix admin pages with `/admin` while preserving legacy route names.
- [x] Beat, drumkit, and blog form components.
- [x] License and category modals.
- [x] Search, pagination, and delete confirmations.

### Tailwind styling foundation

- [x] Audit the legacy stylesheet and component scoped CSS.
- [x] Add Tailwind v4 through `@tailwindcss/vite`.
- [x] Add design tokens in `@theme static`.
- [x] Bridge the compiled `app.css` during the port, then remove it.
- [x] Use a temporary `tw:` prefix during the port, then remove it.
- [x] Convert `app/error.vue` to utilities and remove its legacy rules.
- [x] Document the policy and workflow in `docs/STYLING.md`.
- [x] Verify the error page at 1440 and 522 px, the home page, terms, login,
  and mobile navigation.

### Verification

- [x] `pnpm typecheck` passes.
- [x] `pnpm lint` passes with 0 errors and 5 expected `v-html` warnings.
- [x] `pnpm build` passes.
- [x] SSR verified with `curl`: home, lists, and details contain mock content in the initial HTML.
- [x] Admin SSR verified with a session cookie; unauthenticated `/admin` and `/api/admin/**` redirect or return 401.
- [x] Login, wrong-password 401, logout, and post-logout 401 checked with cookies.
- [x] Missing blog/drumkit records return a real 404.
- [x] Visual QA of all public pages and admin list/dashboard screens.
- [x] Cart add/remove, checkout navigation, and cart summary checked.
- [x] Mock login and auth redirect checked.
- [x] Admin license modal checked.
- [x] Gallery rendering and asset URLs checked.
- [x] Newsletter opt-out page checked.
- [x] Mobile drumkit detail title fixed.
- [x] Mock cover art cleaned up so UI captions are the only titles.
- [x] Gallery fixture URL case fixed.

## Pending

### Backend integration

- [ ] Replace the fixture reads in `server/api/**` with the real Laravel API and verify all response envelopes and error cases.
- [ ] Extend Laravel resources and admin endpoints to return the fields the admin view models need (`basic`, `premium`, `unlimited`, `type`, `drumlink`).
- [ ] Replace the mock login handler with the real session/token flow; keep `requireAdmin` as defense in depth.
- [ ] Wire newsletter subscribe/opt-out and the contact form to real endpoints.
- [ ] Wire donations to the real payment processor.
- [ ] Wire checkout to real payments, order persistence, and receipts.
- [ ] Generate real beat and drumkit downloads and store uploaded media.
- [ ] Replace mock media with real assets and remove generator output from production.
- [ ] Verify server-side search, pagination, and ordering against the real API.

### Tailwind styling port

- [x] Convert the public shell: `AppNavbar`, `AppFooter`, `MusicPlayer`,
  `SimplePlayer`, and shared modals.
- [x] Convert public pages, from the simple routes through `index.vue`.
- [x] Convert terms and blog content to scoped prose blocks.
- [x] Replace Themify and Font Awesome icons with `@nuxt/icon`.
- [x] Self-host Raleway and move the remaining web fonts to head links.
- [x] Convert admin pages off ElaAdmin and Bootstrap.
- [x] Rename the global stylesheet to `app/assets/css/app.css`.
- [x] Restore the material floating-label form fields and the legacy
  placeholder-gradient and mini-player pulse animations.
- [x] Delete the compiled `app.css`, `legacy.css`, and the `tw:` prefix; enable
  Preflight.
- [ ] Tokenize the one-off legacy hex values still used in arbitrary utilities.
- [ ] Add stylelint and CSS size guardrails.
- [ ] Remove unused ElaAdmin and legacy font assets from `frontend/public`.

### Product and UX

- [ ] Run admin CRUD end-to-end against the real API, including validation errors and upload failures.
- [ ] Polish admin tables and forms for tablet and mobile.
- [ ] Audit modals for focus trapping, Escape handling, and keyboard navigation.
- [ ] Run a full accessibility pass (labels, contrast, landmarks, reduced motion).
- [ ] Verify audio playback across Chrome, Firefox, Safari, and mobile browsers.
- [ ] Confirm currency formatting, tax handling, and license rules.
- [ ] Replace remaining `sweetalert2` usage if a native component is preferred.
- [ ] Clean up the remaining terms-page ESLint warnings without regenerating broken markup.

### Quality and operations

- [ ] Add unit tests for the mock BFF handlers, DTO mappers, and fixtures.
- [ ] Add component tests for forms, modals, and cards.
- [ ] Add Playwright end-to-end tests for the public and admin flows.
- [ ] Add CI for install, typecheck, lint, build, and tests.
- [ ] Resolve the dependency vulnerabilities reported by Dependabot.
- [ ] Add error monitoring and structured logging.
- [ ] Run Lighthouse/Core Web Vitals and optimize images, fonts, and bundle size.

### Rendering and deployment

- [ ] Verify per-page SEO metadata, Open Graph tags, sitemap, and robots.
- [ ] Add production environment configuration (`NUXT_APP_SECRET`), deployment documentation, and cookie/security review.
- [ ] Plan URL redirects and cutover from the legacy Laravel routes.
- [ ] Retire the legacy frontend assets after cutover.
- [ ] Run final cross-browser and cross-device QA.

## Known Limitations

- Mock authentication accepts only the demo admin account (`admin@musiclist.test` / `password123`).
- Mock data resets when the Nitro process restarts; create, edit, and delete operations are not persisted.
- Checkout and donations are UI-only in the preview.
- Downloads are mock ZIP payloads, not real archives.
- Admin pages assume a desktop-width viewport.
- The app requires a Node/edge runtime; `nuxt generate` cannot run the BFF or set the session cookie.
