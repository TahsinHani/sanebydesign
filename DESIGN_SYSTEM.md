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
| `--color-sun` | `#F6BD3F` | Hero tag, CTA card, sun button, ribbon star, sun eyebrow |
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
| `--font-display` | Bricolage Grotesque (variable 200–800) | h1–h3, brand, card titles, ribbon, testimonial |
| `--font-body` | Urbanist (variable 100–900) | Body text, buttons |
| `--font-hand` | Satisfy (400 only) | Eyebrows, captions, hero tag, taglines |

`--font-hand-weight: 400` — Satisfy must never be bolded. All `font-display: swap`.

| Class | Size | Weight / leading / tracking |
| --- | --- | --- |
| body | 1.125rem (18px) | 400 / 1.6 |
| `.heading-1` | `clamp(2.6rem, 8.2vw, 5.25rem)` (84px) | 800 / 1.02 / -0.03em, balanced |
| `.heading-2` | `clamp(2rem, 5.1vw, 3.25rem)` (52px) | 800 / 1.05 / -0.025em |
| `.heading-cta` | `clamp(2.2rem, 5.1vw, 3.25rem)` (52px), max 46rem | 800 / 1.02 / -0.03em, balanced |
| `.eyebrow` | 1.75rem (`--plain`: 1.9rem, inherits color) | hand font, accent (`--sun`: sun) |
| `.lead` | body size, max 34rem | ink-soft; `--on-dark` max 32rem |
| Painting titles (`.product-card__title`, `.polaroid__caption`, `.process__caption`) | 1.25rem (20px) | 600 display / hand font |
| `.product-card__kicker` / `.ribbon` | 0.85rem / 1.05rem | uppercase, 0.08em tracking |

## Spacing & layout tokens

| Token | Value |
| --- | --- |
| `--page-width` | 1920px (outer `.page` frame; bands stop here) |
| `--content-width` | 1440px (`.container` = this + 2 × gutter) |
| `--gutter` | `clamp(16px, 4vw, 48px)` |
| `--section-space` | `120px` (every section except the hero) |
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
| `photoSlot(photo)` | `{src, alt, class?}`; lazy `<img>` in a frame |
| `polaroid(caption, photo, rotate, tape, large, class)` | White frame + tape + handwritten caption; `.polaroid--lg` |
| `sectionHead(eyebrow, title, wide)` | Eyebrow + `.heading-2`, max 40rem (`wide` 44rem) |
| `collectionCard(item)` | Numbered colored card link, min-height clamp, hard shadow |
| `productCard(item)` | Photo (5/7 aspect, shown whole, white frame), optional masking tape, kicker, title, optional `text` |
| `processStep(step)` | Photo + hand caption; `offset` pushes it down; optional rotate |
| `feature(title)` | Column with top rule; body via `{% call %}` |

Buttons: `.btn` (pill, 16×30 padding, 700) + `--sm`, `--lg`, `--accent`, `--ink`, `--sun`, `--shadow`.
`.text-link`: bold underlined link, 12px block padding for tap target.
Tape: `.tape` + `--center`, `--wide`, `--left`, `--right`, `--red`.

## Rotation ("hand-placed tilt")

Utilities: `.rotate-n5, n4, n3, n2, n1, 3, 4, 6` (n = negative degrees). Only these exist —
a macro call with another value produces a class with no style.

## Interactions & animation

- Lenis smooth scroll (`lerp` 0.09); touch devices keep native scrolling. In-page links glide and move focus.
- Entrances use `power3/4.out`, about 0.9–1.2s, once on enter. Scrubbed motion: hero parallax, process cards,
  about photo and text, quote, CTA card.
- Header hides on scroll down and returns on scroll up; accent progress bar on top; ribbon is a marquee
  driven by scroll direction and speed.
- Latest work cards land one after another.
- Fine pointers: cards tilt toward the cursor, buttons lean into it. Tape stays above photos.
- Reduced motion or no JavaScript: a static page. Tilts are then plain CSS transforms.
- Hover: plain links change to `--color-ink-soft`; buttons, brand and collection cards keep their colors.
- No custom `:focus` / `:focus-visible` styles (browser defaults apply).

## Responsive rules

- Mostly intrinsic: `clamp()` for type/spacing/photo heights and `auto-fit` grids that drop columns.
- **Only one media query:** `max-width: 640px` — ribbon stacks vertically and hides ✳ separators.
- Header and nav use `flex-wrap` (no hamburger menu).
- Hero gallery is always 2 columns; process strip is always 3 columns (photo heights shrink via clamp).
- `body { overflow-x: hidden }` guards against tilt overflow.
- Wide screens: content capped at 1440px, bands at 1920px.
