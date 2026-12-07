# Styling

The frontend is styled with Tailwind CSS v4. The legacy compiled stylesheet
(`public/css/app.css`) is gone; there is no cascade layer, prefix, or parallel
styling system left.

## Setup

- Tailwind is loaded through `@tailwindcss/vite` in `nuxt.config.ts`.
- `app/assets/css/app.css` is the only global stylesheet and the Tailwind
  entry point. It declares the layer order explicitly:

  ```css
  @layer theme, base, components, utilities;

  @import "tailwindcss/theme.css" layer(theme);
  @import "tailwindcss/preflight.css" layer(base);
  @import "tailwindcss/utilities.css" layer(utilities);
  ```

- Preflight is enabled. Document defaults (body, headings, lists, images,
  borders) come from Preflight; the remaining project-wide rules live in
  `@layer base` in `app.css`.
- Design tokens live in `@theme static`, so their CSS variables are always
  emitted for prose and scoped CSS.
- Use utilities directly in templates. There is no `tw:` prefix.

## Fonts

- Raleway (regular, medium, semibold, bold) is self-hosted from
  `public/fonts/` with `@font-face` in `app.css`.
- Nunito, Raleway italic 500, Roboto Slab, and Poppins 500 load from Google
  Fonts through `app.head.link` in `nuxt.config.ts`, with `preconnect` hints.
- Font families are exposed as `--font-sans`, `--font-heading`,
  `--font-display`, and `--font-accent`.

## Ownership rules

**Global CSS** means document-wide concerns only:

- reset and box model (Preflight)
- `html`, `body`, and `#site-app`
- scrollbar styling
- anchor transitions and focus policy
- theme tokens and `@font-face`

Put these in `app.css` as `@layer base`. Do not add page-specific global
classes.

**Component styling** belongs in the component, using Tailwind utilities in the
template by default. Reuse comes from extracting a Vue component, not from
adding a global class. Shared pieces live in `app/components/` (for example
`AppContainer.vue`, `LoadingSpinner.vue`, player controls, form fields).

**Scoped CSS** is the exception. Use it only when utilities cannot express the
behavior cleanly:

- keyframes and multi-step animations
- complex pseudo-elements or generated content
- CMS or editor markup rendered with `v-html`
- prose blocks such as terms and blog bodies
- third-party selectors that need `:deep()`
- browser-specific pseudo-elements on a component

Start every scoped block with a reason:

```css
/* scoped-exception: player seek animation */
```

Do not style the same property in both utilities and scoped CSS. Scoped CSS is
unlayered, so it wins over layered utilities regardless of source order.

Do not use `@apply` for component styling. Keep utilities in the template. If a
scoped block must use `@apply`, import the Tailwind entry with `@reference`
first.

## Tokens

Add colors, fonts, and breakpoints to `@theme static` in `app.css`:

```css
@theme static {
  --color-brand-blue: #007bff;
  --font-heading: "Poppins", "Helvetica", sans-serif;
}
```

Reference them with utilities (`bg-brand-blue`, `font-heading`) or
`var(--color-brand-blue)` in prose and scoped CSS. Do not use raw hex values
outside `app.css`.

The `bs-sm`, `bs-lg`, and `bs-xl` breakpoints reproduce the Bootstrap container
widths used by `AppContainer.vue`. Prefer Tailwind's default breakpoints for new
layout work; keep `max-[...]` variants where a legacy breakpoint must be
preserved exactly.

## Icons

Use `@nuxt/icon` with the locally installed `lucide` and `mdi` collections.
Themify and Font Awesome are no longer used.

```html
<Icon name="lucide:arrow-left" aria-hidden="true" />
```

Pass `aria-hidden="true"` for decorative icons and an accessible label for
icon-only controls.

## Prose

Terms, blog bodies, and other `v-html` content do not receive Vue scope
attributes. Style them with a scoped `:deep()` prose block driven by theme
variables. Do not put utilities on every generated element.

## Guardrails

- No new `!important`.
- Prefer tokens for repeated colors and brand values. Arbitrary hex utilities
  are allowed where a one-off legacy value must be preserved; move them to
  tokens when that component is next touched.
- No new global classes without a document-wide reason.
- A scoped block without a `scoped-exception:` comment fails review.
- Keep utilities in templates; extract a component instead of growing scoped
  CSS.
- Do not reintroduce a prefix or a parallel global stylesheet.

## Verification

```sh
cd frontend
pnpm typecheck
pnpm lint
pnpm build
pnpm preview
```

Check the error page at `/does-not-exist`, the home page, terms, and mobile
navigation after every shared-shell change. Verify layouts at 1440, 1024, 760,
and 523 px.
