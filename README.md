# SanebyDesign — Landing Page

A single-page site for showcasing handmade paintings, scrapbooks and other work.

It is built with [Eleventy](https://www.11ty.dev/): the page is split into small Nunjucks templates
and reusable components, then compiled to one static `index.html`. Lenis smooth scroll and GSAP
ScrollTrigger add the scroll animations; visitors who prefer reduced motion see the page without them.
Clicking any artwork photo opens it in a lightbox (Three.js, loaded only when needed). New pieces added to
the JSON files join the lightbox automatically.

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
│   │   ├── site.json             Name, title, description, nav, social links (footer)
│   │   ├── categories.json       "What I make" cards
│   │   ├── works.json            "Latest work" product cards
│   │   └── process.json          Photos in the "Little scenes" band
│   ├── _includes/
│   │   ├── layouts/base.njk      <html>/<head>, wraps every page with header + footer
│   │   ├── partials/             header.njk, footer.njk
│   │   ├── sections/             One file per page section (hero, work, about, …)
│   │   └── macros/ui.njk         Reusable components (see below)
│   └── assets/
│       ├── css/                  style.css (base), motion.css (interactions), lightbox.css
│       ├── js/motion.js          Scroll animations
│       ├── js/menu.js            Phone menu
│       ├── js/lightbox.js        Artwork lightbox (+ lightbox-gl.js, its Three.js paper effect)
│       ├── images/               Artwork photos
│       ├── icons/                Favicon and Apple touch icon
│       └── fonts/                Self-hosted fonts: Bricolage Grotesque (headings), Urbanist (body),
│                                 Satisfy (handwritten accents) + their licence files (keep with the fonts)
├── docs/                         Project notes: context, design system, task tracker
├── .github/workflows/deploy.yml  Builds and publishes to GitHub Pages
├── eleventy.config.js
└── package.json
```

`_site/` and `node_modules/` are generated. Don't edit them.

## Components (`src/_includes/macros/ui.njk`)

| Macro | Renders |
| --- | --- |
| `photoSlot(photo)` | A photo frame |
| `polaroid(caption, photo, rotate, tape, large, class)` | Taped, tilted photo with handwritten caption |
| `sectionHead(eyebrow, title, wide)` | Handwritten kicker + section heading |
| `collectionCard(item)` | Numbered category card |
| `productCard(item)` | Photo, category label, title and short description |
| `processStep(step)` | Photo + caption in the process strip |
| `paperTear(edge, class)` | Torn paper edge at the top or bottom of a section |
| `feature(title)` | Column with a heading; body goes inside `{% call %}…{% endcall %}` |

Use them in any template after importing:

```njk
{% import "macros/ui.njk" as ui %}
{{ ui.productCard(item) }}
```

## Customising

**Text.** Edit `src/_data/*.json` for the name, title, nav and cards, and `src/_includes/sections/` for
section headings and paragraphs.

**Adding or removing work.** Add or remove an entry in `works.json`, `categories.json` or `process.json`.
The page markup doesn't need to change.

**Photos.** Put images in `src/assets/images/` and point that item's `photo` at them:

```json
"photo": { "src": "assets/images/sunflowers.jpg", "alt": "Acrylic painting of sunflowers" }
```

**Accent colour.** Change `--color-accent` at the top of `src/assets/css/style.css`.
Alternates from the original design: `#2F4BD8` (blue), `#0F7B6C` (teal), `#B4307A` (magenta).
Other colours, fonts and spacing are CSS custom properties in the same `:root` block.

**Layout widths.** The page frame is capped at `--page-width` (1920px). Full-width bands stop there on
larger screens. Content sits in `.container`, capped at `--content-width` (1440px) plus gutters.
Below those widths, gutters, section spacing, gaps and photo sizes scale fluidly with `clamp()`, and
grids drop columns as space runs out. A 1440px design is centred with 240px margins on a 1920px screen.
