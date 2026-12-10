# demo-transition

A gallery of page transitions, one per theme. Each theme is a small four-page website whose whole look is built around its transition. In the theme where a lens changes, the pages look like optical catalogues; in the one where a timetable flips, they look like a station hall.

- **00 · Scanner** is the reference transition, ported from an earlier blueprint-style site: a cyan scan line sweeps down the screen, and the new page is printed behind it.
- **01–10** are original transitions. Each one was designed by a separate agent from its own seed so the ten do not blur into each other. See [docs/THEMES.md](docs/THEMES.md).

## Open it

Double-click `index.html`. Everything runs from `file://`, with no server and no build step.

Every theme page has a small HUD with these controls:

- **Specimens:** back to the gallery.
- **‹ ›:** the previous or next theme.
- **Slow-mo:** plays transitions at 1/5 speed, so you can see each phase.

URL flags:

| Flag | Effect |
|---|---|
| `?rate=0.2` | Plays every transition at 0.2× speed. |
| `?vt=0` | Pretends the browser has no View Transitions API and shows the fallback path. |

The transitions use the View Transitions API where the browser has it (current Chrome, Edge and Safari; Firefox from version 144). Other browsers get each theme's own fallback. With *reduce motion* turned on in the operating system, pages change instantly.

## Themes

The list is filled in as themes are built. Seeds and status are in [docs/THEMES.md](docs/THEMES.md).

| # | Theme | Transition in one sentence |
|---|---|---|
| 00 | Scanner | A cyan scan line sweeps top to bottom and the new sheet is printed behind it. |

## Reuse a transition in your own site

Every transition lives in two files, separate from the page look:

1. Copy `shared/transit.js` and the theme's `transition.css` and `transition.js`.
2. Give your page this skeleton:
   - one `<main data-outlet>`;
   - one `<template data-page="slug" data-title="…">` per page;
   - links of the form `href="#/slug"`.
3. Load `transit.js`, then the theme's `transition.js`. That file calls `Transit.start({...})`.

The theme's `BRIEF.md` has a **Reuse** section that lists any extra markup the transition needs, for example the scan-bar element.

If your site already has a router, `docs/ENGINE.md` describes the five hooks (`prepare`, `swapped`, `animate`, `fallback`, `cleanup`) so you can call them from it.

## For agents and contributors

Start with [AGENTS.md](AGENTS.md). Run `npm install` once, then `npm run verify`.
