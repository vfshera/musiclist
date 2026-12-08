---
version: 1
slug: "frontend-app-pages-index-vue"
primary_target: "frontend/app/pages/index.vue"
related_targets: ["frontend/app/pages/beats/[id].vue","frontend/app/pages/gallery.vue","frontend/app/components/MusicPlayer.vue","frontend/app/components/AppNavbar.vue"]
---

# Homepage + minimal beat detail — surface brief

**Primary target:** `frontend/app/pages/index.vue`
**Related:** `frontend/app/pages/beats/[id].vue` (new), `frontend/app/pages/gallery.vue` (new), `frontend/app/components/MusicPlayer.vue`, `frontend/app/components/AppNavbar.vue`
**Mode:** Persuade on the homepage, Operate on the crate row and beat detail.

## Audience and job

Artists, songwriters, and producers arrive mid-session, often on a phone, to hear something usable and understand the lease before adding it. Return visitors want the latest drop; first-timers need to know within one screen that this is a producer's store, not a blog. Secondary: read one production note, join the list, or contact the producer.

## Action and proof

Primary action: play a beat from the hero or crate, control it in a persistent dock, then add a named license. Success: a first-time buyer can preview, pause, compare Basic/Premium/Unlimited, and add one beat without scrolling to the footer or leaving the page; on mobile, one-handed.

Proof on hand: 8 mock beats, 3 catalog licenses at $29.99/$49.99/$79.99, 4 kits, 1 note, a gallery. No testimonials, sales counts, press, or real photography. Covers are treated as sleeves: the existing art sits under a paper label carrying catalog number, title, BPM/key, so gradient stock reads as intentional and real art can replace it without a redesign.

## Direction and memorable moment

Producer's Crate: the homepage is one working crate, not a section stack. The hero is the crate lid — the producer promise plus a featured beat you can play. The beat list is the crate. Kits and liner notes are capped side pockets. The close is a direct line to the producer. Memorable moment: pressing play and watching the row, sleeve, and dock sync while the license price stays in view. No play action ever leaves the controls off-screen.

Gallery moves to `/gallery`; the homepage ends after newsletter/contact. The primary nav becomes Beats, Kits, Notes, and Cart; Gallery, Contact, Donate, Info, and Terms live in the footer.

## Constraints

Nuxt 4, Vue 3.5, Tailwind 4, Pinia, existing mock API. Reuse `/api/home`, `/api/beats/[id]`, `/api/gallery`. No payment, admin, auth, or real-asset work. Preserve routes, mock shapes, the MUSICLIST logo, black `#111`, and orangered `#ff4500`. WCAG 2.2 AA: contrast, focus-visible, 44px targets, keyboard player, heading order, reduced motion. Mobile target under roughly 6,500px, down from 10,320px.

## Unresolved decisions

1. **License source of truth.** Catalog: Basic $29.99 / Premium $49.99 / Unlimited $79.99. Terms preview: Basic $0.00 / Standard $29.95 / Premium $99.95 / Unlimited $199.95, with different names and permissions. Recommendation: catalog names and prices are commercial truth; show permission summaries only where the terms agree; flag Basic and Standard for producer correction.
2. **Gallery destination.** Create a minimal `/gallery` captioned grid from `/api/gallery`; no lightbox in this pass.
3. **Terms summary alignment.** Update displayed preview fees to catalog prices and label them summaries, or leave the terms page untouched and link with a disclosure. Do not rewrite legal permissions.

## Direction contract

THESIS: The storefront is a producer's working crate, not a centered-heading content template; it sells sound and license clarity before biography.

OWN-WORLD: Ink-black shell, warm paper labels, orange stamp; condensed sleeve display, monospaced BPM/key/price metadata, thin rules, catalog numbers, stamped badges. No decorative blue, navy, green, or pink; semantic success only.

STORY: Within one screen the visitor understands this is one producer's store, hears a beat, sees the license at the price, and can add it; on a phone the same loop works one-handed.

FIRST VIEWPORT: Sticky ink nav with logo, Beats, Kits, Notes, cart. Asymmetric hero: H1 and one-line promise at left; featured sleeve at right with a large orange play control, BPM/key, tags, and "Basic — $29.99". The first crate rows peek at the fold. No blog-led hero.

FORM: Code-led crate composition: crate-lid hero, numbered tracklist, docked now-playing. seed: none (pinned) — "Producer's Crate: dark editorial, sound-first, orange as the single accent, BPM/key as typographic structure, one producer's voice."

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
