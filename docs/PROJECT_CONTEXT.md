# Project Context

_Audited: 2026-12-01. Describes the code as it exists; anything unverified is marked as such._

## What it is

A one-page landing site for a handmade art studio selling/showcasing paintings, scrapbooks and other
handmade work. It acts as a "showcase" that points visitors to a separate, external portfolio
(`site.portfolioUrl`) where each piece's full process lives.

- Brand name: **SanebyDesign** (tagline "makes things"). Confirmed by the owner; "Tahsin Art Studio" is only the folder name.
- npm package name: `sanebydesign`.
- Scope: **one page for now** (confirmed). Hosting: GitHub Pages from the GitHub repo (confirmed).
- This folder is the whole project; there is no related work elsewhere (confirmed).
- No contact details or external links are published; the owner hasn't supplied them.

## Tech stack

| Area | Choice |
| --- | --- |
| Static site generator | Eleventy (`@11ty/eleventy` ^3.1.8, the only dependency — devDependency) |
| Templating | Nunjucks (`templateFormats: ["njk"]`) |
| Module type | ESM (`"type": "module"`, `eleventy.config.js` uses `export default`) |
| Styling | One hand-written CSS file, custom properties, no preprocessor/framework |
| JavaScript | Lenis + GSAP (ScrollTrigger, SplitText), self-hosted from npm; interactions in `assets/js/motion.js`, phone menu in `assets/js/menu.js` |
| Lightbox | `assets/js/lightbox.js` + Three.js (`three` ^0.188, self-hosted) in `assets/js/lightbox-gl.js`, an ES module imported on demand |
| Fonts | Self-hosted woff2 (Latin subset): Bricolage Grotesque, Urbanist, Satisfy |
| Hosting | GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`) |
| Node | README requires 18+; workflow uses 24; local machine has v24.15.0 |

## Entry points & config

- `eleventy.config.js` — input `src/`, output `_site/`, passthrough copy of `src/assets`, dev server port **8090**.
- `src/index.njk` — the only page. Uses `layouts/base.njk` and includes 8 sections in order.
- `src/_includes/layouts/base.njk` — `<html>`/`<head>` (meta description, title, font preloads for
  Urbanist + Bricolage, stylesheet), wraps content in `.page` with header and footer.

## Structure

```text
src/
  index.njk                    page = ordered list of section includes
  _data/                       content (Eleventy global data)
    site.json                  title, description, brand, tagline, nav, social (footer links)
    categories.json            3 "What I make" cards
    works.json                 12 "Latest work" product cards
    process.json               3 process steps (sketch → mess → piece)
  _includes/
    layouts/base.njk
    partials/header.njk, footer.njk
    sections/hero, collections, work, portfolio, about, contact, cta (.njk)
    macros/ui.njk              reusable components (see DESIGN_SYSTEM.md)
  assets/css/style.css         base styles
  assets/css/motion.css        styles for the interactions
  assets/js/motion.js          scroll-driven interactions
  assets/js/menu.js            phone hamburger menu (independent of motion.js)
  assets/js/lightbox.js        artwork lightbox (dialog, gallery, flight, drag/swipe)
  assets/js/lightbox-gl.js     Three.js paper-sheet renderer for the lightbox (ES module)
  assets/css/lightbox.css      lightbox styles
  assets/images/               artwork photos
  assets/icons/                favicon.png, apple-touch-icon.png
  assets/fonts/                3 woff2 files + OFL.txt + LICENSE-Satisfy.txt
_site/                         generated output (gitignored)
docs/                          PROJECT_CONTEXT.md, DESIGN_SYSTEM.md, TASK_TRACKER.md
```

## Page sections (in render order)

| # | Section | Anchor | Data source | Content |
| --- | --- | --- | --- | --- |
| – | Header | – | `site.nav` | Brand + tagline, nav |
| 1 | Hero | – (`#top` links go to the page top, not to an element) | inline | Tag, H1, lead, CTA + text link; 3 taped polaroids |
| 2 | Collections | `#collections` | `categories.json` | 3 numbered colored cards |
| 3 | Latest work | `#work` | `works.json` | 10 product cards on a white band |
| 4 | Little scenes | `#portfolio` | `process.json` | Dark band, torn paper edges top and bottom (`paperTear`); intro + button to `#work`; 3 photos |
| 5 | About | `#about` | inline + `site.brand` | Large polaroid, story |
| 6 | More from the studio | – | inline | 3 feature columns + quote card |
| 7 | CTA | – | inline | Sun-yellow card with button; included by `footer.njk` (not `index.njk`) so it sits on the footer landscape |
| – | Footer | – | `site` | Full-width landscape (`footer-landscape.jpg`) behind the CTA card; the white section above tears away onto it, and a white paper strip torn along its top carries the copyright line and Facebook / Instagram / Back to top (inline SVG; its filter adds the ragged fibres, embossed rim and shadow; colours from tokens via CSS) |

## Interactions

- `layouts/base.njk` loads the libraries and `assets/js/motion.js`; `eleventy.config.js` copies the library
  files from `node_modules` to `assets/vendor/` (no CDN).
- The script hooks onto class names and section ids, so renaming them in a section can break it.
- Content is visible without JavaScript; with `prefers-reduced-motion` nothing animates.
- Lightbox (2026-12-21): `lightbox.js` finds the photos by class (`.hero .polaroid .photo`, `.product-card .photo`,
  `.process__step .photo`, `.about__photo .photo`) and makes them buttons. It talks to `motion.js` only
  through `lightbox:open` / `lightbox:close` events on `document` (Lenis stops and starts). Three.js
  (`three.module.js` + `three.core.js`, about 430 KB gzipped, unminified since three 0.188 ships no minified
  build) is fetched when the browser is idle or a photo is hovered, never on first paint. Without WebGL, GSAP,
  or with reduced motion, it falls back to plain elements.
- GSAP sets inline `rotate/translate: none` on elements it animates, so the paper sway in `motion.css` uses
  `!important` on those two properties.
- The earlier static page and the separate `motion.html` preview were merged into this one page (2026-12-12).

## Data flow

`_data/*.json` → Eleventy global data (`site`, `categories`, `works`, `process`) →
sections loop over arrays and render via `ui.*` macros. Adding/removing a JSON entry changes the page
without markup edits. Each item's `photo` object needs `src` and `alt`.

## Deployment

`deploy.yml`: on push to `main` (or manual dispatch) → `npm ci` → `npm run build` → upload `_site` →
deploy to GitHub Pages. Requires repo Settings → Pages → Source: GitHub Actions.

**Current state:** git repo created and pushed on 2026-12-01 to
<https://github.com/TahsinHani/sanebydesign> (branch `main`). The expected site address is
<https://tahsinhani.github.io/sanebydesign/>. GitHub Pages still has to be enabled in the repo settings. The action versions pinned in the workflow (checkout@v7, setup-node@v7, configure-pages@v6,
upload-pages-artifact@v5, deploy-pages@v5) were not verified during the audit.

## Key decisions (evidenced in code/comments)

1. **Static output, progressive enhancement.** The HTML is complete without JavaScript; scripts only add motion.
2. **Data-driven content.** Repeating content lives in JSON so the owner can edit without touching markup.
3. **Component macros** in one file (`ui.njk`) for all repeated UI.
4. **Relative URLs everywhere** so the site works from a GitHub Pages sub-path or a root domain.
5. **Self-hosted fonts** (Latin subset), with licences kept alongside; preloads for the two main fonts.
6. **Font change from the original design.** The original design export (in git history at commit `cd2e19e`) used Bricolage Grotesque + **Caveat** +
   **DM Sans**; the current build uses Bricolage + **Satisfy** (hand) + **Urbanist** (body). Stale
   `caveat-latin.woff2` / `dm-sans-latin.woff2` still sit in `_site/assets/fonts/` from older builds
   (Eleventy doesn't clean output). Reason for the change isn't recorded. The owner has confirmed the
   current fonts and colors stay as they are until a planned design system update.
7. **Two-level width system:** page frame 1920px, content 1440px + gutters; fluid `clamp()` scaling
   and intrinsic `auto-fit` grids instead of many breakpoints.
8. **Port 8090** for the dev server because 8080 is used by another local site.
9. **Re-themeable accent:** `--color-accent` with three documented alternates (blue, teal, magenta).
10. **Only real content is published:** unfinished links and contact fields were removed rather than shown as placeholders.

## Verification done during audit

- `npx eleventy` build to a scratch folder succeeded (1 page, 6 files copied, Eleventy 3.1.8).
- Freshly built `index.html` is identical to the existing `_site/index.html` — output is in sync with source.
- No `TODO`/`FIXME` comments in source.
- Re-verified 2026-12-01: git working tree clean on `main`, in sync with `origin/main` (2 commits).
  Token values, rotation utilities, grid minimums, radii and shadows in DESIGN_SYSTEM.md were checked
  against `style.css` and match. GitHub Pages status was not checked (no `gh` CLI on this machine).
