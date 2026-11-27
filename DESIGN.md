# Aayena redesign — design notes

## Benchmark (what we took, what we left)

| Reference | Worth adapting | Leave behind |
|---|---|---|
| FeelWorthy | Warm, lowercase, affirming voice; collections introduced with a one-line tagline; interactive "tap for a reminder" moments; social proof through reels instead of star ratings | Plain Shopify grid rows that repeat section after section |
| Chumbak | Discovery by mood/occasion rather than by product type; witty product naming; hover image swap on cards | Promo-banner overload, sale urgency, emoji-heavy CTAs |
| Nestasia | "Shop the look" thinking — sell the setting, not the object; named collections with their own identity | Category-catalogue homepage, generic brand blurbs |
| Urbanic | Campaign-style hero, huge condensed type, image-first pacing, very little UI chrome | Fast-fashion density |
| Also considered: Ban.do, Areaware, Urban Outfitters Home, Nicobar, The Souled Store, Doodlage, Ikai Asai, Paper Planes zines | Zine/editorial grids, issue numbering, handwritten annotations, tape-and-pin moodboard collage, single-product "drop" pages | Mascot-everywhere and sticker overload that read childish |

## Direction: "The Reflection Issue" (clean pass)

Tagline: **Make your space speak like you.** Following Forbidden Reflections, each section is one headline, one line and one button; product and category grids are uniform; colours are only the brand palette (cream, ink, maroon, soft butter).

The site reads like a printed zine about self-expression — cream paper, maroon ink,
grass-green and sky-blue photography, one hot-pink accent.

Why: every Aayena photo is a mirror shot from above on grass, reflecting the sky and
a hand holding a phone. That is a strong, ownable image style, so the site treats it as
the signature ("shot outside, on purpose") rather than hiding it behind stock rooms.

### Visual language
- **Type** — Anton (huge, uppercase, condensed) for statements; DM Serif Display
  italic for the emotional word in each headline; Bricolage Grotesque for body;
  DM Serif italic also for small margin notes and captions (no handwritten fonts).
- **Colour** — paper `#F7F1E6`, ink `#1E1B26`, maroon `#8B0A0A` (brand), pink
  `#FF3D7F` (one accent per screen), soft butter yellow `#FBE7A1` (the only yellow), grass `#2E6B34`.
- **Shapes** — square-cornered photos with thin ink rules (magazine), circles and
  arches for the mirror motif, washi-tape strips on collage images. No hard drop
  shadows, no rounded-card soup.
- **Rhythm** — every section has its own layout (hero spread, mood mosaic, staggered
  drop grid, moodboard collage, dark campaign spread, editorial founder page, type-only
  finale) so nothing repeats as a rectangle stack.
- **Motion** — text reveals on scroll, a hand-drawn strike-through in the hero, hover
  image swap, a "mirror lens" that follows the cursor in the finale, bag bump on add.
  All motion is disabled under `prefers-reduced-motion`.

### Commerce model
Static GitHub Pages site. Bag is stored in the browser; checkout collects name, city and
notes and sends the whole order to WhatsApp, where price and timeline are confirmed.
No fake reviews, ratings or customer photos: empty slots invite people to tag
@theaayena instead.

## Where to edit content
All products, moods, lifestyle photos and copy live in `assets/data.js`.
- Add real dimensions to a product's `size` (in cm) and the size guide appears on
  its page.
- Add room or customer photos to `LIFESTYLE` / `UGC`; empty entries render as
  "tag us" cards.
