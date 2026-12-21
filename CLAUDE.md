# CLAUDE.md

Single-page static landing site for a handmade art studio (brand in code: **SanebyDesign**).
Built with Eleventy 3 + Nunjucks; output is one `index.html` with scroll-driven interactions (Lenis + GSAP).

Detailed docs — read the relevant one before working:

- [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md) — stack, structure, data flow, decisions
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — tokens, type, color, spacing, components, responsive rules
- [docs/TASK_TRACKER.md](docs/TASK_TRACKER.md) — current status, next step, open tasks, known issues
- [README.md](README.md) — user-facing setup / customisation guide

## Commands

```bash
npm install      # once (Node 18+; local env uses Node 24)
npm start        # dev server at http://localhost:8090 (8080 is taken by another local site)
npm run build    # writes _site/
```

## Rules

- Brand is **SanebyDesign**. Scope is one page for now. Hosting is GitHub Pages.
- Fonts and colors are frozen until the owner's planned design system update.
- Interactions live in `assets/js/motion.js` and `assets/css/motion.css`; the artwork lightbox in
  `assets/js/lightbox.js`, `lightbox-gl.js` (Three.js) and `assets/css/lightbox.css`. The scripts hook onto class names
  and section ids, so check the animations after changing markup. Content must stay visible without
  JavaScript and with reduced motion.
- **Preserve existing work.** Don't redesign, remove features, or restructure without being asked.
- Cards, nav and site details live in `src/_data/*.json`; section headings and paragraphs are written directly in
  `src/_includes/sections/`. Base styles are in `src/assets/css/style.css`, interaction styles in `motion.css`.
- The site copy is the owner's own wording — don't rewrite it unless asked.
- Every `photo` needs `src` and `alt`; there is no placeholder fallback.
- Reuse the macros in `src/_includes/macros/ui.njk` rather than writing new markup for cards/photos/polaroids.
- Use CSS custom properties from `:root`; don't hard-code new colors/fonts/spacing.
- **All asset paths and links must be relative** (`assets/x.jpg`, never `/assets/x.jpg`) — the site deploys under a GitHub Pages sub-path.
- Satisfy (handwritten font) has one weight — always use `var(--font-hand-weight)`, never bold it.
- Keep font licence files next to the fonts.
- Never edit `_site/` or `node_modules/` (generated).
- Publish only real content. Don't invent contact details or links, and don't add placeholders or dead controls;
  leave an item off the page until the owner supplies it.
- Don't leave unused code, styles or assets behind.
- Pushing to `main` deploys the site.
- Inspect the existing code before editing; make the smallest change that solves the task. Don't touch unrelated sections.
- Keep responsive behavior, accessibility and semantic HTML intact.
- No new dependencies without the owner's approval. Ask before destructive changes or major redesigns.
- Read only the docs/files relevant to the task; don't print whole files.

## After each task

1. Summarize modified files and key changes.
2. Report verification (at minimum `npm run build` succeeds; for visual changes, check desktop and phone widths).
3. Decide whether docs need updating (below); if nothing meaningful changed, leave them untouched.
4. Name the next logical task.

## When to update docs

Only for meaningful changes — never for trivial CSS tweaks or just to note that docs were updated.
Edit only the relevant section; don't rewrite files or duplicate information across them.

- `CLAUDE.md`: permanent rules or conventions change.
- `PROJECT_CONTEXT.md`: major features/sections, architecture, dependencies, important technical decisions.
- `DESIGN_SYSTEM.md`: tokens, type/color, reusable components, global responsive or interaction patterns.
- `TASK_TRACKER.md`: meaningful task completed, started or postponed; bugs found or fixed; priorities change.
