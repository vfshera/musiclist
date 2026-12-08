# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Artists, songwriters, and other creators shopping for beats and drumkits, often on a phone. They need to hear a preview, understand what each license permits, and buy or download without friction. Secondary audiences: readers of the production blog and the producer/admin who maintains the catalog.

## Product Purpose

Musiclist is a producer-owned storefront for selling beats and drumkits and publishing production content. Success means a buyer can move from hearing a beat to understanding the license and completing a purchase with confidence, while the producer can publish and maintain catalog content without a developer.

## Positioning

A single producer's store, not a multi-vendor marketplace: beats, drumkits, licensing, and production writing share one brand and one catalog. The license comparison is part of the product, not fine print.

## Operating Context

Buyers browse on desktop and mobile, audition streamed previews, compare Basic/Premium/Unlimited beat licenses, add items to a browser-persisted cart, and check out. Drumkits can be free or paid. The producer uses a separate admin area to create and edit beats, drumkits, blog posts, gallery images, and license prices.

## Capabilities and Constraints

- Nuxt 4 app in `frontend/`; the Laravel/Vue 2 app in `resources/` is legacy and out of scope.
- Nuxt 4.7, Vue 3.5, Tailwind CSS 4, Pinia, Nitro server routes over in-memory mock data, nuxt-auth-utils, SweetAlert2, TipTap in the admin editor.
- Public routes: home, `/tracks`, `/soundkits`, `/blog-posts`, blog article, drumkit detail, checkout, donate, info, terms, newsletter cancel, login, admin.
- The cart persists in `localStorage`. Audio previews play through a global player.
- Checkout is present but has no live payment step; donations, newsletter, and contact are stubbed.
- There is no public beat detail or licensing page yet; beats are previewed and added to the cart from the catalog.
- Beat license prices shown on the terms page do not currently match the catalog prices.
- The admin dashboard uses hard-coded revenue/order data and sample orders unrelated to music.
- Accessibility target is undecided. Known gaps: global focus outline removal, non-keyboard player sliders, incomplete modal focus handling.
- Open decisions: payment provider and fulfillment; real beat detail/licensing page; real imagery and social proof; newsletter/contact delivery; whether beats and drumkits can be purchased together with an accurate combined total.

## Brand Commitments

- Name: Musiclist.
- Binding: black `#111`, orangered `#ff4500`, and the square MUSICLIST logo.
- Typography, components, spacing, layout, and motion may change. The current Raleway body / Roboto Slab display pairing is incumbent evidence, not a binding constraint.

## Evidence on Hand

- Fixture catalog data in `frontend/shared/mocks/` for beats, drumkits, blog posts, gallery images, prices, users, and stats.
- SVG cover art and site imagery under `frontend/public/storage/`.
- A demo admin login exists in `frontend/shared/mocks/auth.ts`.
- Existing copy reads as direct and practical, producer-to-artist.
- No real artist photography, testimonials, press, sales data, or payment credentials are present. Future work must not fabricate them.

## Product Principles

1. **Hear it first.** Audio preview is the primary product interaction; every catalog and detail surface should make auditioning immediate.
2. **Licensing without ambiguity.** The practical difference between Basic, Premium, and Unlimited must be visible at the moment someone decides.
3. **One producer, one voice.** Storefront, product pages, and editorial should feel like the same producer, not a generic marketplace.
4. **Mobile is the store.** Browsing, previewing, and buying must work one-handed on a phone.
5. **The admin is a first-class surface.** Publishing beats, kits, blogs, and gallery content should be fast and reliable.

## Accessibility & Inclusion

Open decision: adopt WCAG 2.2 AA as the target for public and admin surfaces. At minimum, restore visible keyboard focus, make the player and sliders keyboard-operable, trap and restore focus in modals, and keep text contrast readable.
