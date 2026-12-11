# AGENTS.md — demo-transition

A static HTML gallery of page transitions. Each theme pairs one signature transition with a full page design built for it. Theme 00 is the scan-bar transition ported from an earlier blueprint-style site; themes 01–10 are original.

Working rules: small changes, verify before claiming done.

## Map

- [README.md](README.md): what it is, how to open it, how to reuse a transition.
- [docs/ENGINE.md](docs/ENGINE.md): the shared engine contract (`Transit.start`, hooks, `ctx`, query flags).
- [docs/THEME_GUIDE.md](docs/THEME_GUIDE.md): theme folder layout, HTML skeleton, BRIEF template, done checklist.
- [docs/DESIGN_PRINCIPLES.md](docs/DESIGN_PRINCIPLES.md): what "unique" means here, motion craft, accessibility, forbidden list.
- [docs/THEMES.md](docs/THEMES.md): the seed (motion axis + world) and status of every theme.
- [docs/prompts/brief.md](docs/prompts/brief.md) and [docs/prompts/build.md](docs/prompts/build.md): prompts the orchestrator gives theme subagents.
- [.agents/progress.md](.agents/progress.md): where the last session stopped.

```
index.html            gallery hub, reads themes/registry.js
shared/transit.js     engine (classic script, window.Transit)
shared/hud.css        demo HUD (gallery link, prev/next theme, slow-mo)
themes/registry.js    window.THEMES: one entry per theme
themes/NN-slug/       index.html, theme.css, transition.css, transition.js, BRIEF.md, preview.png
scripts/check.mjs     static lint, no dependencies
scripts/frames.mjs    playwright-core: slow-motion frames + behaviour checks
scripts/verify.mjs    check then frames, same arguments
```

## Commands

Run from `demo-transition/`:

| Command | What it does |
|---|---|
| `npm install` | Installs `playwright-core` (dev only; the pages need nothing). |
| `npm run check [-- NN]` | Static lint of the registry, theme files and doc links. |
| `npm run frames [-- NN]` | Opens themes in installed Edge/Chrome, captures the transition, runs behaviour checks, writes `test-results/frames/<dir>/sheet.png` and `themes/<dir>/preview.png`. |
| `npm run verify [-- NN]` | `check` then `frames`. Run it before saying a theme works. |

To look at a theme by hand, double-click `themes/NN-slug/index.html`. No server needed. Add `?rate=0.2` for slow motion and `?vt=0` to force the fallback path.

## Hard rules

1. **Static only.** No build step, no runtime dependencies, no ES modules. Classic `<script src>` only, so `file://` works. The only external resource allowed is Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`), with at most 2 families per theme and a fallback stack.
2. **A theme lives in its own folder.** A theme task edits only `themes/NN-slug/`. Never edit `shared/`, `scripts/` or another theme from a theme task. If the engine blocks you, stop and report the exact gap.
3. **Independence.** While designing or building a theme, do not open sibling theme folders. `themes/00-scanner/` is the only reference implementation you may read. Every theme must be thought up on its own.
4. **Keep to the seed.** The motion axis and world in [docs/THEMES.md](docs/THEMES.md) are fixed. Everything else (name, brand, palette, type, layouts, choreography) is the theme author's.
5. **Motion is CSS or WAAPI.** Transitions use CSS animations, the Web Animations API or `::view-transition-*` pseudo-elements. Sequence phases with `animation-delay` or `animation.finished`. **Never `setTimeout`/`setInterval` for choreography:** slow motion and frame capture rely on `document.getAnimations()`.
6. **Every theme has three paths:** View Transitions (or live DOM), a fallback when the API is missing (`?vt=0`), and `prefers-reduced-motion` (instant swap, ambient loops stopped).
7. **Fictional content only.** No real brands, people, logos or trademarks. No lorem ipsum. Copy is English and reads like a real site in that world.
8. **No images from the web.** Decoration is CSS, inline SVG or generated. Each theme stays around 80 KB or less, excluding fonts.
9. **The registry belongs to the orchestrator.** Subagents report the theme name, tagline and palette in their final message. The orchestrator writes `themes/registry.js` and `docs/THEMES.md`.
10. **Commits belong to the orchestrator,** at the end of a session.

## Workflow for a theme

1. **Brief.** A fresh agent receives [docs/prompts/brief.md](docs/prompts/brief.md) plus one seed and writes only `BRIEF.md`.
2. **Review.** The orchestrator checks the 10 briefs for overlap. The owner approves.
3. **Build.** A fresh agent receives [docs/prompts/build.md](docs/prompts/build.md). It implements the brief, runs `npm run verify -- NN`, and looks at `sheet.png` (at most 3 fix rounds).
4. **Record.** The orchestrator reruns `npm run verify -- NN` only if a theme file other than `BRIEF.md` is newer than `preview.png` (`find themes/NN-* -newer themes/NN-*/preview.png ! -name BRIEF.md ! -name preview.png`); otherwise it runs `npm run check -- NN`. Then it views the sheet, sets `status: 'built'` in the registry and updates [docs/THEMES.md](docs/THEMES.md).

## Done means

- `npm run verify -- NN` passes.
- The theme meets the checklist in [docs/THEME_GUIDE.md](docs/THEME_GUIDE.md#done-checklist).
- `BRIEF.md` matches what was actually built.

Report what was tested. If a check was skipped, say so.
