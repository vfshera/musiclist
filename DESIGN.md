---
name: Musiclist storefront
description: Dark editorial producer storefront for beats, kits, and studio notes.
colors:
  ink: "#111111"
  ink-2: "#191817"
  paper: "#f3ead8"
  accent: "#ff4500"
  smoke: "#8b867c"
  positive: "#3cb371"
typography:
  display: "Anton"
  body: "Archivo"
  mono: "Azeret Mono"
---

# Musiclist Design

## Direction

**Producer’s crate.** A dark, sound-first storefront that feels like a record sleeve and a working catalog, not a SaaS template. The homepage persuades; catalog rows and detail pages operate.

- **Mood:** confident, tactile, editorial, nocturnal.
- **Density:** compact but breathable. Catalog surfaces favor scanability over marketing blocks.
- **Signature:** warm paper sleeves/labels on an ink shell, orange used only for action and signal, typographic metadata (BPM/key/catalog/license).

## Color

- **Ink (`#111111`)** is the default shell. Use `ink-2` for raised panels.
- **Paper (`#f3ead8`)** is the product/sleeve surface and the light closing section. Text on ink is paper/smoke; text on paper is ink.
- **Accent (`#ff4500`)** is the only accent. Use for primary actions, selected states, prices/badges, and small rules. Never use as large body-text fills.
- **Smoke (`#8b867c`)** is metadata/secondary text on dark surfaces.
- Legacy admin/info pages may still render on white (`.site-main` default) until migrated.

## Typography

- **Anton** (`--font-display`): headlines, section titles, prices, big catalog moments. Uppercase, tight leading.
- **Archivo** (`--font-sans`): body copy, UI labels, descriptions.
- **Azeret Mono** (`--font-mono`): metadata, eyebrows, catalog numbers, BPM/key, license codes, controls.

Rules:
- Display type is loud; keep supporting copy plain.
- Metadata is uppercase mono with tracking; avoid decorative label clutter.
- Body measure stays readable (roughly 45–70ch for prose).

## Layout

- Shared container: `StoreContainer` (`max-w-[1320px]`, responsive horizontal padding).
- Dark catalog pages use `bg-ink text-paper pt-[60px]` under the fixed nav.
- Homepage sections are full-width with border separators (`border-white/15` on dark, `border-ink/20` on paper).
- Product grids: 2 columns mobile, 4 columns desktop for kits/sleeves; beat catalog uses crate rows.

## Components

- **AppNavbar:** fixed, dark, wordmark left, catalog links right, crate trigger with count. Mobile menu is a full dark sheet.
- **MusicPlayer:** docked bottom player (`MusicPlayer.vue`), persistent across routes. Shows now-playing, transport, seek, volume (desktop), close. Adds bottom safe-area padding.
- **BeatSleeve:** paper sleeve card for a beat. Cover + catalog/price label + preview CTA; links to beat detail.
- **CrateRow:** compact catalog row for beat lists. Play, title/catalog, BPM/key, tags, price/add action.
- **KitCard:** paper-kit card with cover, type, title, price/free marker, preview + view action.
- **CartModal (`BaseModal`):** “Your crate” modal. Beat licenses editable, kits listed, subtotal shown, checkout CTA.
- **Buttons/controls:** square corners, mono labels, 44px minimum hit areas, visible focus outlines.

## Motion

- Purposeful only: dock/player reveal, hover color/border shifts, subtle image zoom on cards.
- Easing: `--ease-out-strong` for entrances; short color transitions (`~150–220ms`).
- Respect `prefers-reduced-motion`: no smooth scroll/animation-dependent behavior.

## Accessibility

- Skip link to `#main`.
- Visible `focus-visible` outlines (accent on dark, ink on paper).
- Icon-only controls have `aria-label`s; player/dialog state uses appropriate roles/labels.
- Minimum 44px interactive targets for key controls.
- Decorative icons/images marked appropriately (`aria-hidden`, empty alt where decorative).

## Content / Commerce

- Beat detail is the license decision surface: Basic/Premium/Unlimited prices come from catalog data.
- Free sampler beats show “free sampler” state, not a paid license selector.
- Drumkits can be paid (add to crate) or free (direct download).
- Cart copy says “crate”; subtotal is informational and carries to checkout.

## Deferred / out of scope

- Legacy `/checkout` and informational pages (`/info`, `/terms-and-conditions`, `/privacy-policy`, old admin/template pages) still use the older light template and are not redesigned in this pass.
- Payment flow, auth/admin, real asset pipeline, and legal copy rewrites are out of scope.
- Terms/license legal text remains unchanged; catalog prices are the commercial source of truth.
