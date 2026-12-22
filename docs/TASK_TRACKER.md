# Task Tracker

_Status as of audit on 2026-12-01 (re-verified the same day: working tree clean, `main` in sync with
`origin/main`, fresh build identical to `_site/`)._

## Current status

_As of 2026-12-13._ One page with final copy, real artwork and scroll-driven interactions. It builds cleanly.
The changes since the last commit are not committed, and GitHub Pages status has not been checked.

## Next step

1. **Owner:** try the page on a real phone and laptop (checked so far only in headless Chrome).
2. Commit and push, set repo Settings → Pages → Source to "GitHub Actions", and confirm
   <https://tahsinhani.github.io/sanebydesign/> loads.

## Done

- [x] Eleventy 3 project set up (ESM config, `src/` → `_site/`, port 8090)
- [x] Original design export converted into Nunjucks layout, partials, sections and macros
- [x] Content moved to JSON data files (`site`, `categories`, `works`, `process`)
- [x] Reusable component macros (`ui.njk`) — 8 components
- [x] Single structured stylesheet with design tokens
- [x] Self-hosted fonts with licences (switched to Satisfy + Urbanist from the original Caveat + DM Sans)
- [x] Fluid responsive layout (1920 page frame / 1440 content, `clamp()`, auto-fit grids)
- [x] Photo slot supports real images via `src`/`alt` in data
- [x] Relative paths throughout for GitHub Pages sub-path hosting
- [x] GitHub Actions Pages workflow written
- [x] README with setup, deploy and customisation guide
- [x] Scroll-driven interactions (Lenis + GSAP) made the main page; unused code and content removed (2026-12-12)
  short laptop, phone and reduced motion

- [x] Phone layout: hamburger menu, type that shrinks with the screen, tighter spacing, larger hero and
  process artwork on narrow phones, no sideways overflow (2026-12-13; checked in headless Chrome)

- [x] Text ribbon under the hero removed; the hero now leads straight into the collections (2026-12-13)

- [x] Repo tidied: internal docs moved to `docs/`, favicons to `assets/icons/`, unused ribbon files deleted,
  `.editorconfig` and `.gitattributes` (LF line endings) added (2026-12-22)

- [x] Artwork lightbox with Three.js paper-bend flight, drag/swipe and keyboard;
  paper sway with scroll speed (2026-12-21; checked in headless Chrome at 1440 and 390 wide, reduced
  motion, no WebGL, no JS)

- [x] Lightbox restyled to the Figma design: background panel, logo | count, design icons, big caption,
  "A Little Reminder" note on every piece (Miles to Go's from the design, the other 18 written to match
  each picture, at the owner's request), sparkle (2026-12-22; checked at 1920,
  1440, 1280, 1024, 768 and 390 wide, reduced motion, no WebGL)

## To do — content (needs owner input)


- [ ] Optional: contact email, social and portfolio links, if the owner wants them on the page

## To do — technical

- [x] Initialise git and push to GitHub: <https://github.com/TahsinHani/sanebydesign> (branch `main`, 2026-12-01)
- [ ] Set repo Settings → Pages → Source to GitHub Actions and run the deploy workflow
- [ ] Verify workflow action versions resolve on first run
- [ ] Confirm the site is live at <https://tahsinhani.github.io/sanebydesign/>
- [ ] Design system update planned by the owner (fonts and colors stay as they are until then)

## Known issues / gaps (observed, not fixed)

- No Open Graph / social preview tags or canonical URL in `base.njk`.
- **Accessibility (audit 2026-12-01, not fixed):**
  - No custom `:focus-visible` styles and no skip-to-content link.
  - Navs, card grids and process steps aren't lists; collection card titles aren't headings.
  - `body { overflow-x: hidden }` can hide layout overflow.
  - Satisfy used for meaningful text (process captions); small text at 0.85rem (kicker, process labels).
- Only defined rotation utilities work (`n5,n4,n3,n2,n1,3,4,6`); other values silently do nothing.

## Open questions for the owner

- Whether to publish contact details or a portfolio link.
- `_archive/` (the original design export) was deleted on 2026-12-12; it is in git history at `cd2e19e`.
- Decided earlier: brand is SanebyDesign; one page; GitHub Pages from `TahsinHani/sanebydesign` at
  `https://tahsinhani.github.io/sanebydesign/`; fonts and colors unchanged until a design system update.
