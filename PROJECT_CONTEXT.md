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
- Owner details (name, email, city, links) are still placeholders.

## Tech stack

| Area | Choice |
| --- | --- |
| Static site generator | Eleventy (`@11ty/eleventy` ^3.1.8, the only dependency — devDependency) |
| Templating | Nunjucks (`templateFormats: ["njk"]`) |
| Module type | ESM (`"type": "module"`, `eleventy.config.js` uses `export default`) |
| Styling | One hand-written CSS file, custom properties, no preprocessor/framework |
| JavaScript | None in the browser |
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
    site.json                  brand, name, tagline, email, social, city, portfolio/instagram URLs, nav
    categories.json            3 "What I make" cards
    works.json                 4 "Latest work" product cards
    process.json               3 process steps (sketch → mess → piece)
    ribbon.json                4 words for the dark ribbon strip
  _includes/
    layouts/base.njk
    partials/header.njk, footer.njk
    sections/hero, ribbon, collections, work, portfolio, about, contact, cta (.njk)
    macros/ui.njk              reusable components (see DESIGN_SYSTEM.md)
  assets/css/style.css         all styles (896 lines)
  assets/fonts/                3 woff2 files + OFL.txt + LICENSE-Satisfy.txt
_archive/Art Studio Landing Page – Landing page.html   original bundled design export (~435 KB)
_site/                         generated output (gitignored)
```

There is no `src/assets/images/` folder yet — no real photos have been added.

## Page sections (in render order)

| # | Section | Anchor | Data source | Content |
| --- | --- | --- | --- | --- |
| – | Header | – | `site.nav` | Brand + tagline, nav (Collections, Showcase, About me, Portfolio ↗), "Explore the work" button |
| 1 | Hero | `#top` | inline | Highlighter tag, H1, lead, CTA + text link; 3 taped polaroids (1 large) |
| 2 | Ribbon | – | `ribbon.json` | Dark uppercase strip with ✳ separators; `aria-hidden="true"` |
| 3 | Collections | `#collections` | `categories.json` | 3 numbered colored cards |
| 4 | Latest work | `#work` | `works.json` | 4 product cards on a white band |
| 5 | Portfolio/process | `#portfolio` | `process.json` | Dark band; intro + button to external portfolio; 3 process photos |
| 6 | About | `#about` | inline + `site.name` | Large polaroid, story text, handwritten signature |
| 7 | Contact | – | inline + `site.email/social` | 3 feature columns + testimonial card on white band |
| 8 | CTA | – | inline + `site.email` | Sun-yellow card, button + mailto link |
| – | Footer | – | `site` | Brand, Portfolio/Instagram/Email links, "Made by hand in {city}" |

## Data flow

`_data/*.json` → Eleventy global data (`site`, `categories`, `works`, `process`, `ribbon`) →
sections loop over arrays and render via `ui.*` macros. Adding/removing a JSON entry changes the page
without markup edits. Photos: add `src` + `alt` to an item's `photo` object and the `photoSlot` macro
swaps placeholder text for a lazy-loaded `<img>`.

## Deployment

`deploy.yml`: on push to `main` (or manual dispatch) → `npm ci` → `npm run build` → upload `_site` →
deploy to GitHub Pages. Requires repo Settings → Pages → Source: GitHub Actions.

**Current state:** git repo created and pushed on 2026-12-01 to
<https://github.com/TahsinHani/sanebydesign> (branch `main`). The expected site address is
<https://tahsinhani.github.io/sanebydesign/>. GitHub Pages still has to be enabled in the repo settings. The action versions pinned in the workflow (checkout@v7, setup-node@v7, configure-pages@v6,
upload-pages-artifact@v5, deploy-pages@v5) were not verified during the audit.

## Key decisions (evidenced in code/comments)

1. **Static, zero-JS output.** README states "no JavaScript in the browser"; nothing interactive is scripted.
2. **Data-driven content.** Repeating content lives in JSON so the owner can edit without touching markup.
3. **Component macros** in one file (`ui.njk`) for all repeated UI.
4. **Relative URLs everywhere** so the site works from a GitHub Pages sub-path or a root domain.
5. **Self-hosted fonts** (Latin subset), with licences kept alongside; preloads for the two main fonts.
6. **Font change from the original design.** The `_archive` export used Bricolage Grotesque + **Caveat** +
   **DM Sans**; the current build uses Bricolage + **Satisfy** (hand) + **Urbanist** (body). Stale
   `caveat-latin.woff2` / `dm-sans-latin.woff2` still sit in `_site/assets/fonts/` from older builds
   (Eleventy doesn't clean output). Reason for the change isn't recorded. The owner has confirmed the
   current fonts and colors stay as they are until a planned design system update.
7. **Two-level width system:** page frame 1920px, content 1440px + gutters; fluid `clamp()` scaling
   and intrinsic `auto-fit` grids instead of many breakpoints.
8. **Port 8090** for the dev server because 8080 is used by another local site.
9. **Re-themeable accent:** `--color-accent` with three documented alternates (blue, teal, magenta).
10. **Placeholders in `[SQUARE BRACKETS]`** mark every piece of owner-specific content.

## Verification done during audit

- `npx eleventy` build to a scratch folder succeeded (1 page, 6 files copied, Eleventy 3.1.8).
- Freshly built `index.html` is identical to the existing `_site/index.html` — output is in sync with source.
- No `TODO`/`FIXME` comments in source.
- Re-verified 2026-12-01: git working tree clean on `main`, in sync with `origin/main` (2 commits).
  Token values, rotation utilities, grid minimums, radii and shadows in DESIGN_SYSTEM.md were checked
  against `style.css` and match. GitHub Pages status was not checked (no `gh` CLI on this machine).
