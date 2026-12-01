# SanebyDesign — Landing Page

A single-page site for showcasing handmade paintings, scrapbooks and other work.

It is built with [Eleventy](https://www.11ty.dev/): the page is split into small Nunjucks templates
and reusable components, then compiled to one plain static `index.html` (no JavaScript in the browser).

## Getting started

Requires Node.js 18 or newer.

```bash
npm install      # once
npm start        # dev server with live reload at http://localhost:8090
npm run build    # writes the finished site to _site/
```

## Deploying to GitHub Pages

Deployment is automatic via [.github/workflows/deploy.yml](.github/workflows/deploy.yml):
every push to `main` builds the site and publishes it.

One-time setup:

1. Push this folder to a GitHub repository (default branch `main`).
2. In the repo, open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. Push again (or run the workflow from the **Actions** tab). The site appears at
   `https://<username>.github.io/<repo-name>/`.

All asset paths are relative, so the site works both from a repo sub-path like that and from a
root domain (`<username>.github.io` or a custom domain). Keep new links relative too:
write `assets/images/x.jpg`, not `/assets/images/x.jpg`.

Not using GitHub? Run `npm run build` and upload the contents of `_site/` to any static host.

## Structure

```text
.
├── src/
│   ├── index.njk                 The page: lists its sections in order
│   ├── _data/                    Content, edited as JSON
│   │   ├── site.json             Name, email, links, city, nav (used everywhere)
│   │   ├── categories.json       "What I make" cards
│   │   ├── works.json            "Latest work" product cards
│   │   ├── process.json          Sketch → mess → piece steps
│   │   └── ribbon.json           Words in the dark strip under the hero
│   ├── _includes/
│   │   ├── layouts/base.njk      <html>/<head>, wraps every page with header + footer
│   │   ├── partials/             header.njk, footer.njk
│   │   ├── sections/             One file per page section (hero, work, about, …)
│   │   └── macros/ui.njk         Reusable components (see below)
│   └── assets/
│       ├── css/style.css         All styles: tokens → base → layout → components → sections → utilities
│       └── fonts/                Self-hosted fonts: Bricolage Grotesque (headings), Urbanist (body),
│                                 Satisfy (handwritten accents) + their licence files (keep with the fonts)
├── .github/workflows/deploy.yml  Builds and publishes to GitHub Pages
├── eleventy.config.js
├── package.json
└── _archive/                     Original exported bundle, kept for reference; safe to delete
```

`_site/` and `node_modules/` are generated. Don't edit them.

## Components (`src/_includes/macros/ui.njk`)

| Macro | Renders |
| --- | --- |
| `photoSlot(photo)` | A photo frame. Shows placeholder text until you give it an image |
| `polaroid(caption, photo, rotate, tape, large, class)` | Taped, tilted photo with handwritten caption |
| `sectionHead(eyebrow, title, wide)` | Handwritten kicker + section heading |
| `collectionCard(item)` | Numbered category card |
| `productCard(item)` | Photo, details, year and "See details" button |
| `processStep(step)` | Photo + caption in the process strip |
| `feature(title)` | Column with a heading; body goes inside `{% call %}…{% endcall %}` |
| `arrowIcon(size)` | The ↗ link icon |

Use them in any template after importing:

```njk
{% import "macros/ui.njk" as ui %}
{{ ui.productCard(item) }}
```

## Customising

**Your details.** Fill in `src/_data/site.json` once and the name, email, links and city update everywhere.
Remaining placeholders are in `[SQUARE BRACKETS]` in the data files and `src/_includes/sections/`.

**Adding or removing work.** Add or remove an entry in `works.json`, `categories.json` or `process.json`.
The page markup doesn't need to change.

**Photos.** Put images in `src/assets/images/` and add `src` and `alt` to that item's `photo`:

```json
"photo": { "label": "[PRODUCT PHOTO]", "color": "periwinkle",
           "src": "assets/images/sunflowers.jpg", "alt": "Acrylic painting of sunflowers" }
```

The image fills the frame automatically. `color` stays as the background while it loads.

**Accent colour.** Change `--color-accent` at the top of `src/assets/css/style.css`.
Alternates from the original design: `#2F4BD8` (blue), `#0F7B6C` (teal), `#B4307A` (magenta).
Other colours, fonts and spacing are CSS custom properties in the same `:root` block.

**Layout widths.** The page frame is capped at `--page-width` (1920px). Full-width bands stop there on
larger screens. Content sits in `.container`, capped at `--content-width` (1440px) plus gutters.
Below those widths, gutters, section spacing, gaps and photo sizes scale fluidly with `clamp()`, and
grids drop columns as space runs out. A 1440px design is centred with 240px margins on a 1920px screen.
