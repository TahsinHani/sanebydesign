# Design System

Source of truth: `src/assets/css/style.css` (`:root` tokens, sections 1–8). Values below are copied
from that file. Style: playful "scrapbook / studio desk" — taped polaroids, slight tilts, handwritten
kickers, thick ink borders and hard offset shadows on a soft paper background.

> **Status (2026-12-01):** the owner confirmed that the current fonts and colors stay as they are. A design
> system update is planned for later. Don't change tokens until then. Animations and interactions will
> be added gradually.

## Colors

| Token | Value | Use |
| --- | --- | --- |
| `--color-accent` | `#CF3B22` (red-orange) | Primary buttons, eyebrows, brand tagline |
| `--color-ink` | `#1E1B3A` | Text, borders, hard shadows, dark bands, ink button |
| `--color-ink-soft` | `#55516E` | Secondary text, link hover, kickers |
| `--color-paper` | `#F5F3F8` | Page background, testimonial bg |
| `--color-white` | `#FFFFFF` | White bands, polaroid frames, button text |
| `--color-on-dark-soft` | `#C9C5E6` | Lead text on dark band |
| `--color-sun` | `#F6BD3F` | Hero tag, CTA card, sun button, sun eyebrow |
| `--color-periwinkle` | `#C9D2F7` | Swatch |
| `--color-blush` | `#F4C2B8` | Swatch |
| `--tape-sun` | `rgba(246,189,63,.85)` | Default masking tape |
| `--tape-red` | `rgba(207,59,34,.75)` | Red tape variant |
| `--tape-paper` | `--color-paper` (`#F5F3F8`) | Tape on the work cards |

Accent alternates documented in CSS: `#2F4BD8` blue, `#0F7B6C` teal, `#B4307A` magenta.
Swatch utilities: `.bg-sun | periwinkle | blush` (collection cards, via `color` in data).

No dark-mode / `prefers-color-scheme` handling exists.

## Typography

| Token | Font | Role |
| --- | --- | --- |
| `--font-display` | Bricolage Grotesque (variable 200–800) | h1–h3, brand, card titles, testimonial |
| `--font-body` | Urbanist (variable 100–900) | Body text, buttons |
| `--font-hand` | Satisfy (400 only) | Eyebrows, captions, hero tag, taglines |

`--font-hand-weight: 400` — Satisfy must never be bolded. All `font-display: swap`.

Sizes shrink with the screen; the upper value of each `clamp()` is the desktop size. Shared steps in
`:root`: `--text-body` (16→18px), `--text-btn` (16px), `--text-caption` (1.05→1.25rem, captions and
painting titles), `--text-title` (1.25→1.5rem, brand, feature titles, quote), `--text-kicker`
(1.4→1.75rem, eyebrow and hero tag). One-off sizes use a local `clamp()`.

| Class | Size (phone → desktop) | Weight / leading / tracking |
| --- | --- | --- |
| body | `--text-body` | 400 / 1.6 |
| `.heading-1` | `clamp(2.25rem, 8.2vw, 5.25rem)` (84px); 72px on laptops 1024–1439px | 800 / 1.02 / -0.03em, balanced |
| `.heading-2` | `clamp(1.75rem, 5.1vw, 3.25rem)` (52px) | 800 / 1.05 / -0.025em |
| `.heading-cta` | `clamp(1.875rem, 5.1vw, 3.25rem)` (52px), max 46rem | 800 / 1.02 / -0.03em, balanced |
| `.eyebrow` | `--text-kicker` (`--plain`: 1.5rem (24px), inherits color) | hand font, accent (`--sun`: sun) |
| `.lead` | body size, max 34rem | ink-soft; `--on-dark` max 32rem |
| Painting captions (`.polaroid__caption`, `.process__caption`) | `--text-caption` | hand font |
| `.product-card__title` | 1.125rem (18px) | 600 display |
| `.product-card__kicker` | 0.75rem (12px) | uppercase, 0.08em tracking. Card text: kicker → 16px → title → 8px → text (16px) |

## Spacing & layout tokens

| Token | Value |
| --- | --- |
| `--page-width` | 1920px (outer `.page` frame; bands stop here) |
| `--content-width` | 1440px (`.container` = this + 2 × gutter) |
| `--gutter` | `clamp(16px, 4vw, 48px)` |
| `--section-space` | `80px` top and bottom of every section except the hero; sections touch (0 gap). The hero has 40px at the bottom, so 120px separates it from the next section; the dark "Little scenes" band has 120px; the CTA (inside the footer) has 48px at the bottom, above the footer's torn paper strip |
| `--stack-gap` | `clamp(32px, 3vw + 12px, 64px)` |

Other component gaps are mostly fixed px (4–28px) or local `clamp()`s.

## Borders, radii, shadows

- `--border: 2px solid ink`; feature columns use a 4px ink top rule.
- `--radius-pill: 999px` (buttons). Cards: 20px (collection, testimonial), 28px (CTA card). Polaroids and product photos are square-cornered.
- Soft photo shadows: `--shadow-photo`, `--shadow-photo-lg`; `--shadow-card` (product photo frames).
- Hard offset "sticker" shadows: 5px (`.btn--shadow`), 6px (collection card), 8px (CTA card) solid ink.

## Layout primitives

- `.container` — centered, max content width + gutters.
- `.section` — vertical padding.
- `.section-stack` — column flex with `--stack-gap`.
- `.split` — 2-col `auto-fit` grid, collapses to 1 below `--split-min` (420px; About uses 380px).
- `.auto-grid` — card grid, `--grid-min` per use: collections 300px, work 250px, contact 280px.
- `.band--white` (white, no divider lines), `.band--dark` (ink background).

## Components (`src/_includes/macros/ui.njk`)

| Macro | Notes |
| --- | --- |
| `photoSlot(photo)` | `{src, alt, class?, kicker?, text?, reminder?}`; lazy `<img>` in a frame. `kicker`/`text` are shown only in the lightbox, for photos outside the cards; `reminder` adds the lightbox's "A Little Reminder" note (any photo, cards included) |
| `polaroid(caption, photo, rotate, tape, large, class)` | White frame + tape + handwritten caption; `.polaroid--lg` |
| `sectionHead(eyebrow, title, wide)` | Eyebrow + `.heading-2`, max 40rem (`wide` 44rem) |
| `collectionCard(item)` | Numbered colored card (not a link), hard shadow; number 48px → 32px → title 24px → 8px → text, stacked from the top |
| `productCard(item)` | Photo (5/7 aspect, shown whole, white frame), optional masking tape, kicker, title, optional `text` |
| `processStep(step)` | Photo + hand caption; `offset` pushes it down; optional rotate |
| `paperTear(edge, class)` | Torn paper edge (`"top"`: the section above tears down onto this one; `"bottom"`: the section below tears up). Parent needs `position: relative`. White paper; `paper-tear--paper` for the page background. Shared SVG filter in `base.njk` (ragged fibres, embossed rim, shadow); height `--paper-tear-height` (48–120px) |
| `feature(title)` | Column with top rule; body via `{% call %}` |

Buttons: `.btn` (pill, 16px text, 12×28 padding on every button, 700) + `--accent`, `--ink`, `--sun`, `--shadow`.
`.text-link`: bold underlined link, 12px block padding for tap target.
Tape: `.tape` + `--center`, `--wide`, `--left`, `--right`, `--red`.

## Rotation ("hand-placed tilt")

Utilities: `.rotate-n5, n4, n3, n2, n1, 3, 4, 6` (n = negative degrees). Only these exist —
a macro call with another value produces a class with no style.

## Interactions & animation

- Lenis smooth scroll (`lerp` 0.09); touch devices keep native scrolling. In-page links glide and move focus.
- Entrances use `power3/4.out`, about 0.9–1.2s, once on enter. Scrubbed motion: hero parallax, process cards,
  about photo and text, quote, CTA card.
- Header hides on scroll down and returns on scroll up; accent progress bar on top
- Latest work cards land one after another.
- Fine pointers: cards tilt toward the cursor, buttons lean into it. Tape stays above photos.
- Paper sway: polaroids (hero, About) and process steps swing — not the latest-work grid, where it was too busy — up to 1.4° with Lenis scroll speed
  (`--sway` on `<html>`, -1 to 1), neighbours in opposite directions, roughly pivoting on their tape.
- Lightbox (`lightbox.js` / `lightbox-gl.js` / `lightbox.css`): every `.photo` in the hero polaroids, latest
  work, process steps and About opens one gallery in a `<dialog>` on the ink background panel
  (`assets/images/lightbox/`, from the Figma lightbox frame). The piece flies out
  of the page as a WebGL paper sheet (Three.js) that bows in flight and curls when dragged; arrow buttons and keys
  glide to the next piece (short slide on the sharp image: the current one fades out, then the next fades in — never overlapping; ~1.2s), a swipe throws the piece away and brings the next in; closing flies it back to its thumbnail. Captions reuse the card/polaroid text.
  Design (Figma "SanebyDesign", lightbox frame, 1920px, with the owner's later size changes): logo | count
  (current number in sun, Bricolage 16px) top left, close top right, prev (outlined) and next (sun disc) 32px
  round buttons (8px apart, 44px-high tap area) bottom right; caption = kicker (sun, 12px uppercase) → 24px → title
  (Bricolage 64px) → 4px → text (18px, white 80%) and, when the photo has a `reminder`, a
  fading rule and the bulb + "A Little Reminder" note (16px); phones: title 28px, text 16px, note 14px, edge 2px; the piece has a 5px paper-80% inset edge and a
  32px gold sparkle just outside its top right corner. Layout: caption from 160px and piece ending 199px from the right at 1920 (8.33vw /
  10.36vw from 1024px up), bottom edges aligned and the pair centred vertically (phones: piece above caption);
  padding 56px from 1440px wide, 32px below that, 16px under 768px (buttons 40px there). Swipes work anywhere in the middle area.
  Without WebGL the same moves run on plain elements.
- Reduced motion or no JavaScript: a static page. Tilts are then plain CSS transforms. The lightbox still
  works with reduced motion (no flight); without JavaScript photos are plain images.
- Hover: plain links change to `--color-ink-soft`; buttons and brand keep their colors.
- No custom `:focus` / `:focus-visible` styles (browser defaults apply), except the lightbox: clickable
  photos get a 3px accent outline, lightbox buttons a 3px sun outline.

## Responsive rules

- Mostly intrinsic: `clamp()` for type/spacing/photo heights and `auto-fit` grids that drop columns.
- Breakpoints:
  - `max-width: 767.98px`: the nav becomes a hamburger drop-down (`assets/js/menu.js`; without
    JavaScript the links stay visible and wrap).
  - `max-width: 519.98px`: the hero's main painting takes a full row; process steps stack in one column.
- Otherwise the hero gallery is 2 columns and the process strip 3.
- `main { overflow-x: clip }` keeps tilted cards from widening the page.
- `body { overflow-x: hidden }` guards against tilt overflow.
- Wide screens: content capped at 1440px, bands at 1920px.
