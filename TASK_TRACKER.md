# Task Tracker

_Status as of audit on 2026-12-01 (re-verified the same day: working tree clean, `main` in sync with
`origin/main`, fresh build identical to `_site/`)._

## Current status

**Layout and styling complete; content and deployment not done.** All 8 sections, header and footer
are built, styled and responsive, and the site builds cleanly (`_site/` matches source). The code is
committed and pushed to GitHub, but the page is still full of `[PLACEHOLDER]` content, has no real
photos, and has not been deployed (Pages status could not be checked from this machine — `gh` CLI is
not installed).

## Next step

1. **Owner:** in the GitHub repo, set Settings → Pages → Source to "GitHub Actions", then run the
   "Deploy to GitHub Pages" workflow (or push to `main`) and confirm
   <https://tahsinhani.github.io/sanebydesign/> loads with fonts and CSS (this checks that the
   relative paths work under the sub-path).
2. **Then:** fill `src/_data/site.json` with real details. That removes the broken placeholder links
   (portfolio, Instagram, `mailto:`) listed under Known issues.

## Done

- [x] Eleventy 3 project set up (ESM config, `src/` → `_site/`, port 8090)
- [x] Original design export (`_archive/`) converted into Nunjucks layout, partials, sections and macros
- [x] Content moved to JSON data files (`site`, `categories`, `works`, `process`, `ribbon`)
- [x] Reusable component macros (`ui.njk`) — 8 components
- [x] Single structured stylesheet with design tokens
- [x] Self-hosted fonts with licences (switched to Satisfy + Urbanist from the original Caveat + DM Sans)
- [x] Fluid responsive layout (1920 page frame / 1440 content, `clamp()`, auto-fit grids, ribbon mobile rule)
- [x] Photo slot supports real images via `src`/`alt` in data
- [x] Relative paths throughout for GitHub Pages sub-path hosting
- [x] GitHub Actions Pages workflow written
- [x] README with setup, deploy and customisation guide

## To do — content (needs owner input)

- [ ] Fill `site.json`: email, social, city, portfolio URL, Instagram URL
- [ ] `categories.json`: painting medium; "Everything else" description
- [ ] `works.json`: 4 real pieces (photos and alt text added; title and category labels still needed)
- [x] `process.json`: three photos added (finished pieces; captions still say sketch / mess / piece)
- [x] Hero: 3 photos + captions (`hero.njk`)
- [ ] About: story paragraph still needed; photo and signature done (`about.njk`)
- [x] Contact: quote card shows a Haneen Kashaf quote (`contact.njk`)
- [ ] Add remaining photos to `src/assets/images/` with alt text

## To do — technical

- [x] Initialise git and push to GitHub: <https://github.com/TahsinHani/sanebydesign> (branch `main`, 2026-12-01)
- [ ] Set repo Settings → Pages → Source to GitHub Actions and run the deploy workflow
- [ ] Verify workflow action versions resolve on first run
- [ ] Confirm the site is live at <https://tahsinhani.github.io/sanebydesign/>
- [ ] Decide what "View the full showcase" and category CTAs link to (all currently `#work`; the site stays one page for now)
- [ ] Add animations/interactions gradually (none exist yet; designs not specified)
- [ ] Design system update planned by the owner (fonts and colors stay as they are until then)

## Known issues / gaps (observed, not fixed)

- Footer and portfolio button `href`s render placeholder text (e.g. `href="[YOUR PORTFOLIO URL]"`) → broken links until `site.json` is filled.
- "Get in touch" text and footer show `[YOUR EMAIL]` / `[YOUR SOCIAL]`; `mailto:` links are invalid until filled.
- No favicon, Open Graph / social preview tags, or canonical URL in `base.njk`.
- **Accessibility (audit 2026-12-01, not fixed):**
  - WCAG fail: `a:hover` turns the CTA-card text link ink-soft on sun = 4.40:1 (`style.css:120`, `cta.njk:6`).
  - Real photos without `alt` render `alt=""` (`ui.njk:19`) — needs a fallback or warning before photos are added.
  - No custom `:focus-visible` styles and no skip-to-content link.
  - ↗ external icon on the internal "Portfolio" nav link.
  - Navs, card grids and process steps aren't lists; collection cards are whole-card links with no heading.
  - Hero gallery (2 cols) and process (3 cols) don't collapse at 320px; `.photo` fixed 300px height; `body { overflow-x: hidden }`.
  - Satisfy used for meaningful text (process captions); small text at 0.85rem (kicker, process labels).
  - Contact email/social are plain text, not links.
- Ribbon is `aria-hidden`, so its text is hidden from screen readers (appears intentional — decorative).
- Stale `caveat-latin.woff2` and `dm-sans-latin.woff2` in `_site/assets/fonts/` from older builds (harmless; `_site` is gitignored and CI builds fresh).
- Only defined rotation utilities work (`n5,n4,n3,n2,n1,3,4,6`); other values silently do nothing.

## Open questions for the owner

### Answered (2026-12-01)

1. **Brand:** SanebyDesign. ("Tahsin Art Studio" is only the folder name.)
2. **Scope:** one page for now.
3. **Hosting:** served from the GitHub repo (GitHub Pages via the existing workflow).
4. **Fonts:** keep the current fonts (Bricolage Grotesque / Urbanist / Satisfy). The design system will be updated later.
5. **Accent color:** keep `#CF3B22` and the current palette. The design system will be updated later.
6. **Animations/interactions:** planned; to be added gradually.
7. **Other work elsewhere:** none. This folder is the whole project.

### Still open

- The external portfolio URL for `site.portfolioUrl`, along with the other `site.json` details.

### Decided (2026-12-01)

- **Repo:** `TahsinHani/sanebydesign`. The site will be at `https://tahsinhani.github.io/sanebydesign/` (a sub-path; the root `sanebydesign.github.io` address was considered and not chosen).
